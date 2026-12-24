/**
 * Single source of truth for every name shown anywhere in the product.
 * Values are generic placeholders ON PURPOSE (no real names). Replace them here and nowhere else.
 * Never hard-code a company or campus name in components, copy or assets.
 */
export interface BrandConfig {
  projectName: string;
  companyName: string;
  campusName: string;
  batchName: string;
  tagline: string;
  palette: { primary: string; accent: string; glass: string };
  /** URL or imported asset path of a logo image. null renders the generic placeholder shape. */
  logo: string | null;
}

export const brand: BrandConfig = {
  projectName: 'Next Station: Goregaon',
  companyName: 'Our Company',
  campusName: 'Our Campus',
  batchName: 'TAP Grads 2026',
  tagline: 'One batch, one train, one tower of memories.',
  palette: { primary: '#0d131a', accent: '#efb65d', glass: '#8fd3d9' },
  logo: null,
};
