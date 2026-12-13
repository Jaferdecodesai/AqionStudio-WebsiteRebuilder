import type { ClientInput, DesignDecision, DigitalTwin, Industry, Project, Provenance } from '../types';

export const emptyInput: ClientInput = {
  name: '', industry: 'technical_services', country: 'United Arab Emirates', city: 'Dubai', description: '',
  targetCustomer: '', primaryCta: 'Request a quote', phone: '', whatsapp: '', email: '', website: '', maps: '',
  instagram: '', linkedin: '', facebook: '', otherUrls: [],
};

export const defaultDesign: DesignDecision = {
  mode: 'hybrid', primary: '#1d3b2a', accent: '#d9ff57', surface: '#f4f0e8',
  headingFont: 'DM Serif Display', bodyFont: 'Manrope', heroStrategy: 'split', animation: 'restrained',
};

const prov = <T,>(value: T, type: 'user' | 'demo' = 'user', confidence = 1): Provenance<T> => ({
  value, sources: [{ type }], confidence,
});

export function twinFromInput(input: ClientInput): DigitalTwin {
  const missing = [
    !input.phone && 'Phone', !input.email && 'Email', !input.website && 'Official website', 'Founder / leadership',
    'Completed projects', 'Testimonials',
  ].filter(Boolean) as string[];
  const filled = [input.name, input.description, input.industry, input.city, input.phone, input.email, input.website].filter(Boolean).length;
  return {
    identity: { companyName: prov(input.name || 'Untitled client') },
    business: { description: prov(input.description), industry: prov(input.industry) },
    services: [], locations: input.city ? [prov(`${input.city}, ${input.country}`)] : [],
    contacts: {
      ...(input.phone ? { phone: prov(input.phone) } : {}),
      ...(input.whatsapp ? { whatsapp: prov(input.whatsapp) } : {}),
      ...(input.email ? { email: prov(input.email) } : {}),
    },
    team: [], projects: [], testimonials: [],
    social: {
      instagram: input.instagram ? prov(input.instagram) : undefined,
      linkedin: input.linkedin ? prov(input.linkedin) : undefined,
      facebook: input.facebook ? prov(input.facebook) : undefined,
    },
    sources: [
      { type: 'user', status: 'verified', note: 'Entered in Aqion WebRebuild AI' },
      ...(input.website ? [{ type: 'website' as const, url: input.website, status: 'queued' as const }] : []),
      ...(input.maps ? [{ type: 'maps' as const, url: input.maps, status: 'queued' as const }] : []),
    ],
    conflicts: [], missingInformation: missing,
    confidence: { Identity: input.name ? 100 : 20, Services: 0, Contacts: Math.round(([input.phone, input.email, input.whatsapp].filter(Boolean).length / 3) * 100), Locations: input.city ? 90 : 0, 'Brand assets': 0, Projects: 0 },
    completeness: Math.round((filled / 7) * 100),
  };
}

export function classifyIndustry(text: string): Industry {
  const value = text.toLowerCase();
  if (/hvac|mep|electrical|plumb|maintenance|facility|technical/.test(value)) return 'technical_services';
  if (/law|legal|advocate|attorney/.test(value)) return 'legal';
  if (/business setup|company formation|free zone|pro service/.test(value)) return 'business_setup';
  if (/school|training|education|academy|institute|course/.test(value)) return 'education';
  if (/real estate|property|broker|developer/.test(value)) return 'real_estate';
  if (/construction|contracting/.test(value)) return 'construction';
  if (/interior|fit-out|fitout/.test(value)) return 'interior_design';
  if (/consult|account|corporate/.test(value)) return 'professional_services';
  return 'other_services';
}

export function newProject(input: ClientInput): Project {
  const slug = (input.name || 'untitled-client').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), slug, createdAt: now, updatedAt: now, status: 'draft', input, twin: twinFromInput(input), assets: [], design: defaultDesign };
}

export const industryLabels: Record<Industry, string> = {
  technical_services: 'Technical services', legal: 'Legal', business_setup: 'Business setup', education: 'Education',
  real_estate: 'Real estate', construction: 'Construction', interior_design: 'Interior design', professional_services: 'Professional services', other_services: 'Other services',
};

export const industrySections: Record<Industry, string[]> = {
  technical_services: ['Hero', 'Core services', 'Company', 'Industries served', 'Project gallery', 'Work process', 'Service areas', 'Quote CTA'],
  legal: ['Hero', 'Practice areas', 'About the firm', 'Leadership', 'Expertise', 'Testimonials', 'FAQ', 'Consultation CTA'],
  business_setup: ['Hero', 'Setup services', 'Mainland / Free zone / Offshore', 'Process', 'Jurisdictions', 'Packages', 'FAQ', 'Consultation CTA'],
  education: ['Hero', 'Programs', 'Learning experience', 'Faculty', 'Facilities', 'Accreditations', 'Outcomes', 'Admissions CTA'],
  real_estate: ['Hero', 'Featured properties', 'Buy / Rent / Sell', 'Communities', 'Property types', 'Agents', 'Gallery', 'Lead form'],
  construction: ['Hero', 'Capabilities', 'Company', 'Sectors', 'Project showcase', 'Process', 'HSE', 'Tender CTA'],
  interior_design: ['Hero', 'Selected work', 'Design services', 'Studio', 'Process', 'Materials', 'Testimonials', 'Consultation CTA'],
  professional_services: ['Hero', 'Services', 'Expertise', 'Advisors', 'Process', 'Insights', 'FAQ', 'Consultation CTA'],
  other_services: ['Hero', 'Services', 'About', 'Why choose us', 'Work', 'Process', 'Testimonials', 'Contact CTA'],
};
