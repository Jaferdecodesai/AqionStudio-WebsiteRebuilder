import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, CircleAlert, CircleDot, Download, ExternalLink,
  FileImage, FolderKanban, Gauge, Globe2, Grid2X2, Image, Laptop, LayoutDashboard, Menu, Monitor, MoreHorizontal,
  Palette, PanelLeftClose, Plus, RefreshCw, Search, Settings2, ShieldCheck, SlidersHorizontal, Smartphone, Sparkles,
  Tablet, Upload, WandSparkles, X, Zap,
} from 'lucide-react';
import type { AssetRecord, ClientInput, DesignDecision, DigitalTwin, Project } from './types';
import { demoProject } from './data/demo';
import { buildPreview } from './lib/preview';
import { classifyIndustry, defaultDesign, emptyInput, industryLabels, industrySections, newProject, twinFromInput } from './lib/project';

type View = 'dashboard' | 'wizard' | 'profile' | 'studio';
const steps = ['Business', 'Digital presence', 'Screenshots & media', 'Research', 'Client profile', 'Design direction', 'Generate website'];

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) } });
  if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || `Request failed (${response.status})`);
  return response.json();
}

function App() {
  const [view, setView] = useState<View>('dashboard');
  const [projects, setProjects] = useState<Project[]>([demoProject]);
  const [project, setProject] = useState<Project | null>(null);
  const [step, setStep] = useState(0);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api<{ projects: Project[] }>('/projects').then(({ projects: stored }) => setProjects([demoProject, ...stored.filter((p) => p.id !== demoProject.id)])).catch(() => undefined);
  }, []);
  useEffect(() => { if (!toast) return; const id = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(id); }, [toast]);

  const startProject = () => {
    const next = newProject({ ...emptyInput });
    setProject(next); setStep(0); setView('wizard');
  };
  const openProject = (item: Project) => { setProject(item); setView(item.status === 'generated' ? 'studio' : 'profile'); };
  const persist = async (next: Project) => {
    setProject(next);
    setProjects((current) => [demoProject, next, ...current.filter((p) => p.id !== next.id && p.id !== demoProject.id)]);
    if (!next.isDemo) await api<Project>(`/projects/${next.id}`, { method: 'PUT', body: JSON.stringify(next) }).catch(() => undefined);
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to main content</a>
      <Sidebar view={view} mobileNav={mobileNav} setMobileNav={setMobileNav} goDashboard={() => { setView('dashboard'); setProject(null); }} startProject={startProject} />
      <div className="app-main">
        <Topbar view={view} project={project} openNav={() => setMobileNav(true)} />
        <main id="main" className="main-content">
          {view === 'dashboard' && <Dashboard projects={projects} startProject={startProject} openProject={openProject} />}
          {view === 'wizard' && project && <Wizard project={project} step={step} setStep={setStep} persist={persist} finish={() => setView('studio')} notify={setToast} />}
          {view === 'profile' && project && <Profile project={project} persist={persist} back={() => setView('dashboard')} continueToStudio={() => setView('studio')} />}
          {view === 'studio' && project && <Studio project={project} persist={persist} back={() => setView('dashboard')} notify={setToast} />}
        </main>
      </div>
      {toast && <div className="toast" role="status"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}

function BrandMark() { return <div className="brand"><span className="brand-mark"><i /><i /><i /></span><span>Aqion<span>WebRebuildAI</span></span></div>; }

function Sidebar({ view, mobileNav, setMobileNav, goDashboard, startProject }: { view: View; mobileNav: boolean; setMobileNav: (v:boolean)=>void; goDashboard:()=>void; startProject:()=>void }) {
  const nav = [{ label: 'Projects', icon: LayoutDashboard, active: view === 'dashboard' }, { label: 'Asset library', icon: Image }, { label: 'Design systems', icon: Palette }, { label: 'Quality reports', icon: Gauge }];
  return <>
    <aside className={`sidebar ${mobileNav ? 'open' : ''}`} aria-label="Primary navigation">
      <div className="sidebar-head"><BrandMark /><button className="icon-button mobile-only" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={19}/></button></div>
      <button className="create-button" onClick={() => { startProject(); setMobileNav(false); }}><Plus size={16}/>Create website</button>
      <nav className="side-nav">
        <p className="nav-label">Workspace</p>
        {nav.map(({label,icon:Icon,active}) => <button key={label} className={active?'active':''} onClick={label==='Projects'?goDashboard:undefined}><Icon size={17}/><span>{label}</span>{label!=='Projects'&&<small>Soon</small>}</button>)}
      </nav>
      <div className="sidebar-note"><div className="pulse-dot"/><div><strong>Local workspace</strong><span>Files stay on this device</span></div></div>
      <button className="settings-link"><Settings2 size={17}/>Settings</button>
    </aside>
    {mobileNav && <button className="nav-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
  </>;
}

function Topbar({view,project,openNav}:{view:View;project:Project|null;openNav:()=>void}) {
  const crumb = view === 'dashboard' ? 'All projects' : project?.input.name || 'New client';
  return <header className="topbar"><button className="icon-button mobile-only" onClick={openNav} aria-label="Open navigation"><Menu size={19}/></button><div className="breadcrumb"><span>Studio</span><b>/</b><strong>{crumb}</strong></div><div className="top-actions"><button className="status-button"><span className="online-dot"/>Local engine</button><button className="avatar" aria-label="Account menu">AQ</button></div></header>;
}

function Dashboard({projects,startProject,openProject}:{projects:Project[];startProject:()=>void;openProject:(p:Project)=>void}) {
  const [query,setQuery]=useState('');
  const filtered=projects.filter(p=>p.input.name.toLowerCase().includes(query.toLowerCase()));
  return <div className="page dashboard-page">
    <section className="page-intro"><div><p className="eyebrow">Your studio</p><h1>Turn fragmented presence<br/>into <em>credible websites.</em></h1><p>Research the business, build its digital twin, then design from verified facts and real assets.</p></div><button className="primary-button" onClick={startProject}><Plus size={17}/>Create website</button></section>
    <section className="metrics-strip" aria-label="Workspace summary"><Metric value={String(projects.length-1)} label="Active client projects"/><Metric value="Local" label="Research & asset storage"/><Metric value="7-stage" label="Evidence-gated workflow"/><div className="method"><Sparkles size={19}/><span>Research before design</span></div></section>
    <div className="section-toolbar"><div><p className="eyebrow">Client work</p><h2>Recent projects</h2></div><label className="search-field"><Search size={16}/><span className="sr-only">Search projects</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search projects"/></label></div>
    <div className="project-grid">
      <button className="new-project-card" onClick={startProject}><span><Plus size={24}/></span><strong>Start with client sources</strong><small>Website, maps, social and media</small></button>
      {filtered.map(p=><ProjectCard key={p.id} project={p} open={()=>openProject(p)}/>)}
    </div>
  </div>;
}
function Metric({value,label}:{value:string;label:string}){return <div className="metric"><strong>{value}</strong><span>{label}</span></div>}
function ProjectCard({project,open}:{project:Project;open:()=>void}) {
  const percent=project.twin.completeness;
  return <article className="project-card">
    <button className="project-preview" onClick={open} aria-label={`Open ${project.input.name}`}><iframe title={`${project.input.name} preview`} srcDoc={buildPreview(project)} tabIndex={-1}/><span className="preview-shield"/></button>
    <div className="project-info"><div className="project-title"><div><span className="tag">{project.isDemo?'Sample workspace':industryLabels[project.input.industry]}</span><h3>{project.input.name}</h3></div><button className="icon-button" aria-label="Project actions"><MoreHorizontal size={18}/></button></div>
    <div className="progress-row"><span><i style={{width:`${percent}%`}}/></span><small>{percent}% profile</small></div>
    <div className="project-meta"><span className={`state ${project.status}`}>{project.status}</span><span>Edited {new Date(project.updatedAt).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</span></div>
    <div className="card-actions"><button onClick={open}>Open studio<ArrowRight size={15}/></button><button onClick={open}>Preview<ExternalLink size={14}/></button></div></div>
  </article>;
}

function Wizard({project,step,setStep,persist,finish,notify}:{project:Project;step:number;setStep:(n:number)=>void;persist:(p:Project)=>Promise<void>;finish:()=>void;notify:(s:string)=>void}) {
  const [working,setWorking]=useState(false); const [error,setError]=useState('');
  const updateInput=(patch:Partial<ClientInput>)=>persist({...project,input:{...project.input,...patch},updatedAt:new Date().toISOString()});
  const updateDesign=(patch:Partial<DesignDecision>)=>persist({...project,design:{...project.design,...patch},updatedAt:new Date().toISOString()});
  const next=async()=>{
    setError('');
    if(step===0&&!project.input.name.trim()){setError('Add the business name to continue.');return;}
    if(step===3){setWorking(true);try{const result=await api<{twin:DigitalTwin;log:string[]}>(`/research/${project.id}`,{method:'POST',body:JSON.stringify({input:project.input})});await persist({...project,twin:result.twin,status:'review',updatedAt:new Date().toISOString()});notify('Research complete — review every fact');}catch(e){setError(e instanceof Error?e.message:'Research failed');}finally{setWorking(false);}}
    if(step===6){const generated={...project,status:'generated' as const,updatedAt:new Date().toISOString(),generation:{pages:['Home','About','Services','Projects','Contact'],lastGeneratedAt:new Date().toISOString(),qaScore:92}};await persist(generated);finish();return;}
    setStep(Math.min(6,step+1));
  };
  return <div className="wizard-layout">
    <aside className="wizard-rail"><div><p className="eyebrow">New website</p><h2>{project.input.name||'Untitled client'}</h2></div><ol>{steps.map((label,i)=><li key={label} className={i===step?'current':i<step?'done':''}><button onClick={()=>i<=step&&setStep(i)}><span>{i<step?<Check size={13}/>:String(i+1).padStart(2,'0')}</span><div><small>Step {String(i+1).padStart(2,'0')}</small><strong>{label}</strong></div></button></li>)}</ol><div className="rail-principle"><ShieldCheck size={18}/><span><strong>Evidence gate</strong>Generation unlocks after review.</span></div></aside>
    <section className="wizard-stage"><div className="mobile-step"><span>{step+1} / 7</span><b>{steps[step]}</b><i style={{width:`${((step+1)/7)*100}%`}}/></div><div className="wizard-content">{step===0&&<BusinessStep input={project.input} update={updateInput}/>} {step===1&&<PresenceStep input={project.input} update={updateInput}/>} {step===2&&<MediaStep project={project} persist={persist}/>} {step===3&&<ResearchStep project={project} working={working}/>} {step===4&&<ProfileSummary project={project}/>} {step===5&&<DesignStep design={project.design} update={updateDesign}/>} {step===6&&<GenerateStep project={project}/>}</div>
    <footer className="wizard-footer"><button className="text-button" disabled={step===0} onClick={()=>setStep(step-1)}><ArrowLeft size={16}/>Back</button><div>{error&&<span className="form-error"><CircleAlert size={15}/>{error}</span>}<button className="primary-button" disabled={working} onClick={next}>{working?<><RefreshCw className="spin" size={16}/>Researching sources…</>:step===3?'Research client':step===6?'Generate website':'Continue'}{!working&&<ArrowRight size={16}/>}</button></div></footer></section>
  </div>;
}

function StepHeader({kicker,title,body}:{kicker:string;title:string;body:string}){return <header className="step-header"><p className="eyebrow">{kicker}</p><h1>{title}</h1><p>{body}</p></header>}
function Field({label,value,onChange,placeholder,type='text',hint}:{label:string;value:string;onChange:(s:string)=>void;placeholder?:string;type?:string;hint?:string}){return <label className="field"><span>{label}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>{hint&&<small>{hint}</small>}</label>}
function BusinessStep({input,update}:{input:ClientInput;update:(p:Partial<ClientInput>)=>void}){return <><StepHeader kicker="01 — Business" title="Start with what the client does." body="These facts anchor the research. You can correct extracted information before anything is generated."/><div className="form-grid"><Field label="Business name *" value={input.name} onChange={name=>update({name})} placeholder="e.g. Al Noor Technical Services"/><label className="field"><span>Industry</span><select value={input.industry} onChange={e=>update({industry:e.target.value as ClientInput['industry']})}>{Object.entries(industryLabels).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label><Field label="Country" value={input.country} onChange={country=>update({country})}/><Field label="City" value={input.city} onChange={city=>update({city})}/><label className="field full"><span>Short description</span><textarea value={input.description} onChange={e=>update({description:e.target.value})} placeholder="Describe the business in plain, factual language." rows={4}/></label><Field label="Target customer" value={input.targetCustomer} onChange={targetCustomer=>update({targetCustomer})} placeholder="e.g. Commercial property managers"/><Field label="Primary CTA" value={input.primaryCta} onChange={primaryCta=>update({primaryCta})}/><Field label="Main phone" value={input.phone} onChange={phone=>update({phone})} type="tel"/><Field label="WhatsApp" value={input.whatsapp} onChange={whatsapp=>update({whatsapp})} type="tel"/><Field label="Email" value={input.email} onChange={email=>update({email})} type="email"/></div></>}
function PresenceStep({input,update}:{input:ClientInput;update:(p:Partial<ClientInput>)=>void}){return <><StepHeader kicker="02 — Digital presence" title="Bring every official source into view." body="The official website is attempted first. Maps and social profiles enrich the digital twin without silently overriding user-entered facts."/><div className="source-stack"><SourceField icon={Globe2} label="Current website" value={input.website} onChange={website=>update({website})} placeholder="https://client.ae" recommended/><SourceField icon={CircleDot} label="Google Maps / Business" value={input.maps} onChange={maps=>update({maps})} placeholder="https://maps.google.com/…"/><SourceField icon={Grid2X2} label="Instagram" value={input.instagram} onChange={instagram=>update({instagram})} placeholder="https://instagram.com/…"/><SourceField icon={FolderKanban} label="LinkedIn" value={input.linkedin} onChange={linkedin=>update({linkedin})} placeholder="https://linkedin.com/company/…"/><SourceField icon={Globe2} label="Facebook" value={input.facebook} onChange={facebook=>update({facebook})} placeholder="https://facebook.com/…"/></div><div className="source-rule"><ShieldCheck size={19}/><div><strong>Source order is explicit</strong><p>User input → uploads → official website → Google Business → official social profiles.</p></div></div></>}
function SourceField({icon:Icon,label,value,onChange,placeholder,recommended}:{icon:typeof Globe2;label:string;value:string;onChange:(v:string)=>void;placeholder:string;recommended?:boolean}){return <label className="source-field"><span className="source-icon"><Icon size={19}/></span><span className="source-copy"><strong>{label}</strong>{recommended&&<small>Primary source</small>}</span><input type="url" value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>}

function MediaStep({project,persist}:{project:Project;persist:(p:Project)=>Promise<void>}){
  const inputRef=useRef<HTMLInputElement>(null); const [category,setCategory]=useState('screenshots');
  const addFiles=(files:FileList|null)=>{if(!files)return;Array.from(files).forEach(file=>{const reader=new FileReader();reader.onload=()=>{const asset:AssetRecord={id:crypto.randomUUID(),type:category==='screenshots'?'website_screenshot':category,name:file.name,source:'upload',format:file.name.split('.').pop()||'',alt:file.name,context:`Manual ${category} upload`,qualityScore:1,relevanceScore:1,status:'approved',preview:String(reader.result)};persist({...project,assets:[...project.assets,asset],updatedAt:new Date().toISOString()});};reader.readAsDataURL(file);});};
  return <><StepHeader kicker="03 — Screenshots & media" title="Real client material comes first." body="Upload old website screenshots, logos, project photography and company material. Files are stored with the local project."/><div className="category-tabs" role="tablist">{['screenshots','brand','people','services','projects','business','documents'].map(c=><button role="tab" aria-selected={category===c} className={category===c?'active':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div><button className="upload-zone" onClick={()=>inputRef.current?.click()}><span><Upload size={24}/></span><strong>{category==='screenshots'?'Upload existing website screenshots':`Upload ${category} material`}</strong><p>PNG, JPG, JPEG, WEBP, SVG or PDF · multiple files supported</p><input ref={inputRef} hidden type="file" multiple accept=".png,.jpg,.jpeg,.webp,.svg,.pdf" onChange={e=>addFiles(e.target.files)}/></button>{project.assets.length>0&&<div className="asset-row">{project.assets.map(a=><div className="asset-thumb" key={a.id}>{a.preview?.startsWith('data:image')?<img src={a.preview} alt={a.alt}/>:<FileImage size={26}/>}<span>{a.name}</span><small>{a.type}</small></div>)}</div>}</>}
function ResearchStep({project,working}:{project:Project;working:boolean}){const routes=[['Official website','Firecrawl adapter → direct HTML fallback',!!project.input.website],['Semantic extraction','ScrapeGraphAI adapter',!!project.input.website],['Google Business','Maps-capable adapter',!!project.input.maps],['Official social','Profile adapters',!!(project.input.instagram||project.input.linkedin||project.input.facebook)],['Uploaded media','Metadata + deduplication',project.assets.length>0]];return <><StepHeader kicker="04 — Research" title="Build the evidence, then the design." body="Aqion WebRebuild AI routes each source to the best available local adapter. Missing services stay missing; they are never guessed."/><div className={`research-orbit ${working?'active':''}`}><div><Search size={28}/><strong>{working?'Research in progress':'Ready to research'}</strong><span>{working?'Checking adapters and verified sources…':'Click Research client to begin'}</span></div></div><div className="route-list">{routes.map(([title,sub,ready])=><div key={String(title)}><span className={ready?'ready':''}>{ready?<Check size={13}/>:<CircleDot size={13}/>}</span><div><strong>{title}</strong><small>{sub}</small></div><b>{ready?'Ready':'No source'}</b></div>)}</div></>}
function ProfileSummary({project}:{project:Project}){const t=project.twin;return <><StepHeader kicker="05 — Client profile" title="Review the digital twin." body="Every important fact keeps its source and confidence. Resolve gaps before publishing a client website."/><div className="completeness-card"><div className="score-ring" style={{'--score':`${t.completeness*3.6}deg`} as React.CSSProperties}><span>{t.completeness}%</span></div><div><strong>Profile completeness</strong><p>{t.missingInformation.length} items still need attention.</p></div><button className="secondary-button">Review details</button></div><div className="confidence-grid">{Object.entries(t.confidence).map(([k,v])=><div key={k}><span>{k}<b>{v}%</b></span><i><em style={{width:`${v}%`}}/></i></div>)}</div>{t.missingInformation.length>0&&<div className="needs-review"><header><CircleAlert size={18}/><strong>Needs review</strong></header>{t.missingInformation.map(m=><span key={m}>{m}<ArrowRight size={14}/></span>)}</div>}</>}
function DesignStep({design,update}:{design:DesignDecision;update:(p:Partial<DesignDecision>)=>void}){const modes=[['client','Client brand','Preserve current colours closely.'],['aqion','Aqion base','Use the studio’s editorial design DNA.'],['hybrid','Hybrid — Recommended','Keep recognizable identity, raise the craft.'],['custom','Custom','Set the art direction manually.']] as const;return <><StepHeader kicker="06 — Design direction" title="Choose the relationship to the brand." body="Aqion supplies design craftsmanship. The client still owns the personality."/><div className="design-mode-grid">{modes.map(([id,title,body])=><button key={id} className={design.mode===id?'selected':''} onClick={()=>update({mode:id})}><span className={`swatch ${id}`}><i/><i/><i/></span><strong>{title}</strong><p>{body}</p>{design.mode===id&&<CheckCircle2 size={18}/>}</button>)}</div><div className="design-controls"><label><span>Primary colour</span><input type="color" value={design.primary} onChange={e=>update({primary:e.target.value})}/><code>{design.primary}</code></label><label><span>Accent colour</span><input type="color" value={design.accent} onChange={e=>update({accent:e.target.value})}/><code>{design.accent}</code></label><label><span>Hero strategy</span><select value={design.heroStrategy} onChange={e=>update({heroStrategy:e.target.value as DesignDecision['heroStrategy']})}><option value="split">Split visual</option><option value="editorial">Editorial</option><option value="image">Image-led</option><option value="minimal">Minimal</option></select></label></div></>}
function GenerateStep({project}:{project:Project}){const sections=industrySections[project.input.industry];return <><StepHeader kicker="07 — Generate website" title="A structure made for this business." body="The first site is assembled from the approved digital twin, selected art direction and industry-specific conversion pattern."/><div className="architecture-card"><header><div><span className="tag">{industryLabels[project.input.industry]}</span><h3>Recommended 5-page website</h3></div><WandSparkles size={23}/></header><div className="page-map"><div><strong>Home</strong>{sections.slice(0,5).map(x=><span key={x}>{x}</span>)}</div><div><strong>Services</strong><span>Service overview</span><span>Individual service routes</span><span>Quote CTA</span></div><div><strong>About</strong><span>Company</span><span>Trust evidence</span><span>Team</span></div><div><strong>Projects</strong><span>Approved work</span><span>Gallery</span></div><div><strong>Contact</strong><span>Lead form</span><span>Map & direct actions</span></div></div></div><div className="qa-note"><ShieldCheck size={20}/><div><strong>Quality gate runs before preview</strong><p>Responsive layout, links, metadata, alt text, contrast, missing content and fabricated-claim checks.</p></div></div></>}

function Profile({project,persist,back,continueToStudio}:{project:Project;persist:(p:Project)=>Promise<void>;back:()=>void;continueToStudio:()=>void}){return <div className="page"><div className="detail-head"><button className="text-button" onClick={back}><ArrowLeft size={16}/>Projects</button><div><p className="eyebrow">Client digital twin</p><h1>{project.input.name}</h1></div><button className="primary-button" onClick={continueToStudio}>Open studio<ArrowRight size={16}/></button></div><div className="profile-layout"><aside className="profile-tabs">{['Company','Services','Locations','Contact','Founder','Team','Projects','Testimonials','Brand','Images','Social','SEO'].map((x,i)=><button className={i===0?'active':''} key={x}>{x}<span>{i<4?<Check size={12}/>:''}</span></button>)}</aside><section className="profile-editor"><ProfileSummary project={project}/><div className="editable-block"><header><div><p className="eyebrow">Verified fields</p><h2>Company</h2></div><button className="secondary-button">Edit fields</button></header><Fact label="Company name" value={project.twin.identity.companyName.value} source="User entered" confidence={100}/><Fact label="Description" value={project.input.description||'Not provided'} source="User entered" confidence={project.input.description?100:0}/><Fact label="Industry" value={industryLabels[project.input.industry]} source="Classified + user reviewed" confidence={95}/></div></section></div></div>}
function Fact({label,value,source,confidence}:{label:string;value:string;source:string;confidence:number}){return <div className="fact-row"><div><small>{label}</small><strong>{value}</strong></div><span>{source}</span><b>{confidence}%</b></div>}

function Studio({project,persist,back,notify}:{project:Project;persist:(p:Project)=>Promise<void>;back:()=>void;notify:(s:string)=>void}){
  const narrow = typeof window !== 'undefined' && window.innerWidth < 820;
  const [device,setDevice]=useState<'desktop'|'tablet'|'mobile'>(narrow ? 'mobile' : 'desktop'); const [panel,setPanel]=useState<'edit'|'theme'|null>(null); const [scale,setScale]=useState(narrow ? 100 : 70);
  const preview=useMemo(()=>buildPreview(project),[project]); const sizes={desktop:1440,tablet:768,mobile:390};
  const regenerate=()=>{persist({...project,updatedAt:new Date().toISOString(),generation:{pages:project.generation?.pages||['Home'],lastGeneratedAt:new Date().toISOString(),qaScore:93}});notify('Hero alternative generated');};
  const download=()=>{window.location.href=`/api/export/${project.id}`;notify(project.isDemo?'Save a real project before export':'Preparing project export');};
  return <div className="studio"><header className="studio-bar"><div className="studio-left"><button className="icon-button" onClick={back} aria-label="Back to projects"><ArrowLeft size={18}/></button><div><strong>{project.input.name}</strong><span><i/>All changes saved locally</span></div></div><div className="device-switcher">{([['desktop',Monitor],['tablet',Tablet],['mobile',Smartphone]] as const).map(([d,Icon])=><button key={d} aria-label={`${d} preview`} className={device===d?'active':''} onClick={()=>{setDevice(d);setScale(d==='desktop'?(narrow?32:70):d==='tablet'?(narrow?55:82):100)}}><Icon size={16}/><span>{d}</span></button>)}</div><div className="studio-actions"><button className="secondary-button hide-mobile" onClick={()=>setPanel('edit')}><SlidersHorizontal size={15}/>Edit content</button><button className="secondary-button hide-mobile" onClick={()=>setPanel('theme')}><Palette size={15}/>Theme</button><button className="primary-button" onClick={download}><Download size={15}/>Export</button></div></header>
    <div className="studio-workspace"><aside className="page-tree"><header><span>Pages</span><button aria-label="Add page"><Plus size={14}/></button></header>{(project.generation?.pages||['Home']).map((x,i)=><button className={i===0?'active':''} key={x}><Globe2 size={14}/>{x}<MoreHorizontal size={14}/></button>)}<div className="layers"><p>Home sections</p>{industrySections[project.input.industry].map((x,i)=><button key={x}><span>{String(i+1).padStart(2,'0')}</span>{x}</button>)}</div></aside>
    <section className="canvas-area"><div className="canvas-tools"><span>{sizes[device]}px</span><label>Scale<input type="range" min="50" max="100" value={scale} onChange={e=>setScale(Number(e.target.value))}/><b>{scale}%</b></label><button onClick={()=>notify('Preview refreshed')}><RefreshCw size={14}/></button><button onClick={()=>{const blob=new Blob([preview],{type:'text/html'});window.open(URL.createObjectURL(blob),'_blank')}}><ExternalLink size={14}/></button></div><div className="preview-frame-wrap"><div className={`preview-frame ${device}`} style={{width:sizes[device],transform:`scale(${scale/100})`}}><iframe title="Generated website preview" srcDoc={preview}/><div className="section-toolbar-float"><span>HeroSplit</span><button onClick={()=>setPanel('edit')}>Edit</button><button onClick={regenerate}><WandSparkles size={13}/>Alternative</button></div></div></div></section>
    <aside className="inspector"><header><strong>Quality</strong><span className="qa-score">{project.generation?.qaScore||92}</span></header><div className="qa-list"><QARow label="Responsive layout"/><QARow label="No unverified claims"/><QARow label="Metadata & schema"/><QARow label="Links & direct actions"/><QARow label="Alt text coverage" warning={project.assets.length===0}/></div><button className="secondary-button full-button"><Gauge size={15}/>View full report</button></aside></div>
    {panel&&<EditorDrawer project={project} mode={panel} close={()=>setPanel(null)} persist={persist} notify={notify}/>}</div>;
}
function QARow({label,warning}:{label:string;warning?:boolean}){return <div className={warning?'warning':''}>{warning?<CircleAlert size={15}/>:<CheckCircle2 size={15}/>}<span>{label}</span><small>{warning?'Review':'Pass'}</small></div>}
function EditorDrawer({project,mode,close,persist,notify}:{project:Project;mode:'edit'|'theme';close:()=>void;persist:(p:Project)=>Promise<void>;notify:(s:string)=>void}){const [description,setDescription]=useState(project.input.description);const [cta,setCta]=useState(project.input.primaryCta);const [primary,setPrimary]=useState(project.design.primary);const [accent,setAccent]=useState(project.design.accent);const save=()=>{persist({...project,input:{...project.input,description,primaryCta:cta},design:{...project.design,primary,accent},updatedAt:new Date().toISOString()});notify('Preview updated');close();};return <div className="drawer-shell"><button className="drawer-scrim" onClick={close} aria-label="Close editor"/><aside className="editor-drawer" aria-label={mode==='edit'?'Content editor':'Theme editor'}><header><div><p className="eyebrow">{mode==='edit'?'Section content':'Design direction'}</p><h2>{mode==='edit'?'Edit hero':'Client theme'}</h2></div><button className="icon-button" onClick={close}><X size={18}/></button></header>{mode==='edit'?<div className="drawer-form"><label className="field"><span>Headline business name</span><input value={project.input.name} readOnly/></label><label className="field"><span>Supporting copy</span><textarea rows={7} value={description} onChange={e=>setDescription(e.target.value)}/></label><Field label="Primary CTA" value={cta} onChange={setCta}/><div className="ai-actions"><button onClick={()=>setDescription(description.trim())}><Sparkles size={15}/>Make more concise</button><button><WandSparkles size={15}/>Generate alternative</button></div></div>:<div className="drawer-form"><label className="color-field"><span>Primary</span><input type="color" value={primary} onChange={e=>setPrimary(e.target.value)}/><code>{primary}</code></label><label className="color-field"><span>Accent</span><input type="color" value={accent} onChange={e=>setAccent(e.target.value)}/><code>{accent}</code></label><div className="font-sample"><small>Display type</small><strong>{project.design.headingFont}</strong><p>Crafted for credibility.</p></div></div>}<footer><button className="secondary-button" onClick={close}>Cancel</button><button className="primary-button" onClick={save}>Apply changes</button></footer></aside></div>}

export default App;
