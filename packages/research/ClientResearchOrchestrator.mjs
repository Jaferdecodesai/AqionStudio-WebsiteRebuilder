import { FirecrawlAdapter } from './firecrawl/FirecrawlAdapter.mjs';
import { ScrapeGraphAdapter } from './scrapegraph/ScrapeGraphAdapter.mjs';
import { DirectHtmlAdapter } from './direct/DirectHtmlAdapter.mjs';

const provenance = (value, type, url, confidence) => ({ value, sources: [{ type, url }], confidence });
const serviceSignal = /service|solution|maintenance|repair|installation|practice|course|program|property|project|consult/i;
const industryRules = [
  ['technical_services', /hvac|mep|electrical|plumb|maintenance|facility|technical/i], ['legal', /law|legal|advocate|attorney/i],
  ['business_setup', /business setup|company formation|free zone|pro service/i], ['education', /school|training|education|academy|institute|course/i],
  ['real_estate', /real estate|property|broker|developer/i], ['construction', /construction|contracting/i], ['interior_design', /interior|fit.?out/i],
];

export class ClientResearchOrchestrator {
  constructor() { this.firecrawl = new FirecrawlAdapter(); this.scrapegraph = new ScrapeGraphAdapter(); this.direct = new DirectHtmlAdapter(); }
  async research(input, seedTwin) {
    const twin = structuredClone(seedTwin); const log = [];
    if (!input.website) { log.push('No official website was provided.'); return { twin, log }; }
    let page;
    if (await this.firecrawl.available()) {
      try { page = await this.firecrawl.scrape(input.website); log.push('Official website extracted with local Firecrawl.'); }
      catch (error) { log.push(`Firecrawl failed: ${error.message}. Trying direct HTML.`); }
    } else log.push('Local Firecrawl is unavailable. Trying direct HTML extraction.');
    if (!page) page = await this.direct.scrape(input.website);
    const sourceUrl = page.url || input.website;
    const combined = `${page.title || ''} ${page.description || ''} ${(page.headings || []).join(' ')}`;
    if (!input.description && page.description) twin.business.description = provenance(page.description, 'website', sourceUrl, .86);
    if (!input.name && page.title) twin.identity.companyName = provenance(page.title.split(/[|–—-]/)[0].trim(), 'website', sourceUrl, .78);
    if (!input.email && page.emails?.[0]) twin.contacts.email = provenance(page.emails[0], 'website', sourceUrl, .82);
    if (!input.phone && page.phones?.[0]) twin.contacts.phone = provenance(page.phones[0], 'website', sourceUrl, .72);
    const candidates = (page.headings || []).filter((heading) => serviceSignal.test(heading) && !/our services|services|solutions|what we do/i.test(heading)).slice(0, 8);
    twin.services = candidates.map((value) => provenance(value, 'website', sourceUrl, .68));
    const inferred = industryRules.find(([,regex]) => regex.test(combined))?.[0];
    if (inferred && input.industry === 'other_services') twin.business.industry = provenance(inferred, 'website', sourceUrl, .68);
    twin.sources = twin.sources.map((source) => source.type === 'website' ? { ...source, status: 'verified', note: `Extracted by ${page.provider || 'local adapter'}` } : source);
    twin.confidence.Services = twin.services.length ? 68 : 0;
    twin.confidence.Contacts = Math.round(([twin.contacts.phone, twin.contacts.email, twin.contacts.whatsapp].filter(Boolean).length / 3) * 100);
    twin.missingInformation = twin.missingInformation.filter((item) => !(item === 'Phone' && twin.contacts.phone) && !(item === 'Email' && twin.contacts.email) && !(item === 'Official website'));
    if (!twin.services.length && !twin.missingInformation.includes('Verified service list')) twin.missingInformation.unshift('Verified service list');
    const fields = [twin.identity.companyName?.value, twin.business.description?.value, twin.services.length, twin.locations.length, twin.contacts.phone || twin.contacts.email];
    twin.completeness = Math.round((fields.filter(Boolean).length / fields.length) * 100);
    if (await this.scrapegraph.available()) log.push('ScrapeGraphAI is available for page-specific semantic enrichment.');
    else log.push('ScrapeGraphAI is not configured; no semantic facts were invented.');
    return { twin, log };
  }
}
