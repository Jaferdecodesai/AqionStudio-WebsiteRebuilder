export type Industry = 'technical_services' | 'legal' | 'business_setup' | 'education' | 'real_estate' | 'construction' | 'interior_design' | 'professional_services' | 'other_services';
export type ProjectStatus = 'draft' | 'researching' | 'review' | 'generated';
export type SourceType = 'user' | 'upload' | 'website' | 'maps' | 'linkedin' | 'instagram' | 'facebook' | 'demo';

export interface Provenance<T = string> {
  value: T;
  sources: { type: SourceType; url?: string; label?: string }[];
  confidence: number;
}

export interface ClientInput {
  name: string;
  industry: Industry;
  country: string;
  city: string;
  description: string;
  targetCustomer: string;
  primaryCta: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  maps: string;
  instagram: string;
  linkedin: string;
  facebook: string;
  otherUrls: string[];
}

export interface AssetRecord {
  id: string;
  type: string;
  name: string;
  source: SourceType;
  sourceUrl?: string;
  localPath?: string;
  format: string;
  width?: number;
  height?: number;
  alt: string;
  context: string;
  qualityScore: number;
  relevanceScore: number;
  status: 'approved' | 'pending' | 'rejected';
  preview?: string;
}

export interface DigitalTwin {
  identity: { companyName: Provenance; tradingName?: Provenance };
  business: { description: Provenance; industry: Provenance<Industry> };
  services: Provenance[];
  locations: Provenance[];
  contacts: { phone?: Provenance; whatsapp?: Provenance; email?: Provenance };
  team: Provenance[];
  projects: Provenance[];
  testimonials: Provenance[];
  social: Record<string, Provenance | undefined>;
  sources: { type: SourceType; url?: string; status: 'verified' | 'queued' | 'unavailable'; note?: string }[];
  conflicts: string[];
  missingInformation: string[];
  confidence: Record<string, number>;
  completeness: number;
}

export interface DesignDecision {
  mode: 'client' | 'aqion' | 'hybrid' | 'custom';
  primary: string;
  accent: string;
  surface: string;
  headingFont: string;
  bodyFont: string;
  heroStrategy: 'split' | 'editorial' | 'image' | 'minimal';
  animation: 'restrained' | 'none' | 'expressive';
}

export interface Project {
  id: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  status: ProjectStatus;
  input: ClientInput;
  twin: DigitalTwin;
  assets: AssetRecord[];
  design: DesignDecision;
  generation?: { pages: string[]; lastGeneratedAt: string; qaScore: number };
  isDemo?: boolean;
}
