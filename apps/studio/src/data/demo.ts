import type { Project } from '../types';

export const demoProject: Project = {
  id: 'demo-northline', slug: 'northline-technical-services', isDemo: true,
  createdAt: '2026-09-15T08:00:00.000Z', updatedAt: '2026-09-16T08:00:00.000Z', status: 'generated',
  input: {
    name: 'Northline Technical Services', industry: 'technical_services', country: 'United Arab Emirates', city: 'Dubai',
    description: 'A clearly labelled sample workspace used to demonstrate the Aqion WebRebuild AI workflow. It does not represent a real company.',
    targetCustomer: 'Commercial property teams', primaryCta: 'Request a site visit', phone: '+971 00 000 0000', whatsapp: '', email: 'demo@example.com',
    website: '', maps: '', instagram: '', linkedin: '', facebook: '', otherUrls: [],
  },
  twin: {
    identity: { companyName: { value: 'Northline Technical Services', sources: [{ type: 'demo', label: 'Sample data' }], confidence: 1 } },
    business: { description: { value: 'Demonstration content only.', sources: [{ type: 'demo' }], confidence: 1 }, industry: { value: 'technical_services', sources: [{ type: 'demo' }], confidence: 1 } },
    services: ['HVAC maintenance', 'Electrical works', 'Plumbing support'].map(value => ({ value, sources: [{ type: 'demo' as const }], confidence: 1 })),
    locations: [{ value: 'Dubai, United Arab Emirates', sources: [{ type: 'demo' }], confidence: 1 }],
    contacts: { phone: { value: '+971 00 000 0000', sources: [{ type: 'demo' }], confidence: 1 } },
    team: [], projects: [], testimonials: [], social: {}, sources: [{ type: 'demo', status: 'verified', note: 'Sample data — not client research' }],
    conflicts: [], missingInformation: ['Verified client website', 'Real logo', 'Authentic project photographs', 'Verified testimonials'],
    confidence: { Identity: 100, Services: 100, Contacts: 33, Locations: 100, 'Brand assets': 0, Projects: 0 }, completeness: 56,
  },
  assets: [],
  design: { mode: 'hybrid', primary: '#173e2a', accent: '#d9ff57', surface: '#f4f0e8', headingFont: 'DM Serif Display', bodyFont: 'Manrope', heroStrategy: 'split', animation: 'restrained' },
  generation: { pages: ['Home', 'About', 'Services', 'Projects', 'Contact'], lastGeneratedAt: '2026-09-16T08:00:00.000Z', qaScore: 92 },
};
