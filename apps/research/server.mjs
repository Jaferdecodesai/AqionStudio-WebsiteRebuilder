import express from 'express';
import archiver from 'archiver';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ClientResearchOrchestrator } from '../../packages/research/ClientResearchOrchestrator.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const clientsDir = path.join(root, 'data', 'clients');

// Optional repo-root .env. Existing process environment wins, so a shell
// export or CI variable is never replaced by the file.
try {
  const text = await readFile(path.join(root, '.env'), 'utf8');
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) continue;
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[key] = value;
  }
} catch (error) {
  if (error?.code !== 'ENOENT') throw error;
}

const app = express(); app.use(express.json({ limit: '20mb' }));
await mkdir(clientsDir, { recursive: true });

const projectPath = (id) => path.join(clientsDir, id, 'project.json');
async function readProject(id) { return JSON.parse(await readFile(projectPath(id), 'utf8')); }

app.get('/api/health', (_req,res) => res.json({ ok:true, storage:clientsDir, firecrawl:process.env.FIRECRAWL_URL || 'http://127.0.0.1:3002' }));
app.get('/api/projects', async (_req,res) => {
  const names = await readdir(clientsDir, { withFileTypes:true }); const projects=[];
  for (const entry of names) if (entry.isDirectory()) { try { projects.push(await readProject(entry.name)); } catch {} }
  projects.sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))); res.json({projects});
});
app.put('/api/projects/:id', async (req,res) => {
  if (req.params.id !== req.body.id) return res.status(400).json({error:'Project id mismatch'});
  const dir = path.join(clientsDir, req.params.id); await mkdir(dir,{recursive:true}); await writeFile(path.join(dir,'project.json'),JSON.stringify(req.body,null,2));
  await Promise.all(['raw/website','raw/social','raw/maps','uploads/screenshots','uploads/logos','uploads/team','uploads/projects','uploads/services','uploads/documents','assets/logos','assets/people','assets/services','assets/projects','assets/locations','assets/graphics','assets/social','extracted'].map(p=>mkdir(path.join(dir,p),{recursive:true})));
  await writeFile(path.join(dir,'client-digital-twin.json'),JSON.stringify(req.body.twin,null,2));
  await writeFile(path.join(dir,'brand-profile.json'),JSON.stringify({palette:{primary:req.body.design.primary,accent:req.body.design.accent,surface:req.body.design.surface},typography:{heading:req.body.design.headingFont,body:req.body.design.bodyFont},source:'user-reviewed design decision'},null,2));
  await writeFile(path.join(dir,'design-decision.json'),JSON.stringify(req.body.design,null,2)); res.json(req.body);
});
app.post('/api/research/:id', async (req,res) => {
  try { const orchestrator=new ClientResearchOrchestrator(); const result=await orchestrator.research(req.body.input, req.body.input ? seedTwin(req.body.input) : {}); res.json(result); }
  catch(error){res.status(422).json({error:error instanceof Error?error.message:'Research failed'});}
});
app.get('/api/export/:id', async (req,res) => {
  try { const project=await readProject(req.params.id); const safe=(project.slug||'client-site').replace(/[^a-z0-9-]/g,''); res.attachment(`${safe}-website.zip`); const zip=archiver('zip',{zlib:{level:9}}); zip.on('error',(error)=>res.destroy(error)); zip.pipe(res); zip.append(exportHtml(project),{name:'index.html'}); zip.append(JSON.stringify(project.twin,null,2),{name:'client-data/client-digital-twin.json'}); zip.append(JSON.stringify(project.design,null,2),{name:'client-data/design-decision.json'}); zip.append('User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n',{name:'robots.txt'}); zip.append(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.com/</loc></url></urlset>`,{name:'sitemap.xml'}); zip.append('# Exported by Aqion WebRebuild AI\n\nReview every fact, contact method, image licence and placeholder before deployment.\n',{name:'README.md'}); await zip.finalize(); }
  catch(error){res.status(404).json({error:'Project export is unavailable. Save the project first.'});}
});

function seedTwin(input){const p=(value,type='user')=>({value,sources:[{type}],confidence:1});const missing=[!input.phone&&'Phone',!input.email&&'Email','Founder / leadership','Completed projects','Testimonials'].filter(Boolean);return {identity:{companyName:p(input.name||'Untitled client')},business:{description:p(input.description||''),industry:p(input.industry)},services:[],locations:input.city?[p(`${input.city}, ${input.country}`)]:[],contacts:{...(input.phone?{phone:p(input.phone)}:{}),...(input.whatsapp?{whatsapp:p(input.whatsapp)}:{}),...(input.email?{email:p(input.email)}:{})},team:[],projects:[],testimonials:[],social:{},sources:[{type:'user',status:'verified',note:'Entered in Aqion WebRebuild AI'},...(input.website?[{type:'website',url:input.website,status:'queued'}]:[]),...(input.maps?[{type:'maps',url:input.maps,status:'queued'}]:[])],conflicts:[],missingInformation:missing,confidence:{Identity:input.name?100:20,Services:0,Contacts:Math.round(([input.phone,input.email,input.whatsapp].filter(Boolean).length/3)*100),Locations:input.city?90:0,'Brand assets':0,Projects:0},completeness:35};}
function esc(value=''){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}
function exportHtml(p){const services=p.twin.services.length?p.twin.services.map(s=>s.value):['Add verified services'];return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(p.input.description)}"><title>${esc(p.input.name)}</title><style>*{box-sizing:border-box}body{margin:0;background:${p.design.surface};color:#171815;font-family:Arial,sans-serif}main,header,footer{padding:clamp(24px,6vw,90px)}header{display:flex;justify-content:space-between;border-bottom:1px solid #0002}h1,h2{font-family:Georgia,serif;letter-spacing:-.04em}h1{font-size:clamp(52px,9vw,110px);line-height:.9;max-width:1000px}.eyebrow{font:11px monospace;text-transform:uppercase;color:${p.design.primary}}p{max-width:680px;line-height:1.7;color:#555}.cta{display:inline-block;margin-top:20px;padding:15px 22px;border-radius:99px;background:${p.design.primary};color:white}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:60px}.card{padding:28px;background:white;border-radius:20px}@media(max-width:700px){.grid{grid-template-columns:1fr}} </style></head><body><header><strong>${esc(p.input.name)}</strong><span>${esc(p.input.city)}</span></header><main><div class="eyebrow">${esc(p.input.industry.replaceAll('_',' '))}</div><h1>${esc(p.input.name)}</h1><p>${esc(p.input.description||'Company description pending final review.')}</p><span class="cta">${esc(p.input.primaryCta||'Enquire')}</span><section class="grid">${services.map((s,i)=>`<article class="card"><small>0${i+1}</small><h2>${esc(s)}</h2></article>`).join('')}</section></main><footer>Generated from a reviewed Client Digital Twin.</footer></body></html>`;}

app.listen(4174,'127.0.0.1',()=>console.log('Aqion WebRebuild AI research service: http://127.0.0.1:4174'));
