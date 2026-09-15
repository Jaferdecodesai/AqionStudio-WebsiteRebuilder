import { describe, expect, it } from 'vitest';
import { classifyIndustry, newProject } from './project';

describe('industry routing', () => {
  it('classifies technical service businesses', () => expect(classifyIndustry('Commercial HVAC and MEP maintenance')).toBe('technical_services'));
  it('classifies legal firms', () => expect(classifyIndustry('Corporate law and legal advisory')).toBe('legal'));
});

describe('digital twin seed', () => {
  it('preserves user facts with full confidence', () => {
    const project = newProject({ name: 'Verified Co', industry: 'professional_services', country: 'UAE', city: 'Dubai', description: 'Advisory services.', targetCustomer: '', primaryCta: 'Book a consultation', phone: '', whatsapp: '', email: '', website: '', maps: '', instagram: '', linkedin: '', facebook: '', otherUrls: [] });
    expect(project.twin.identity.companyName.value).toBe('Verified Co');
    expect(project.twin.identity.companyName.confidence).toBe(1);
    expect(project.twin.missingInformation).toContain('Official website');
  });
});
