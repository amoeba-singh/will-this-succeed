import { brand, type BrandConfig } from './brand.config';

/** Read brand values in components. Do not import brand.config directly in UI code. */
export function useBrand(): BrandConfig {
  return brand;
}

/** Push the configured palette into CSS variables so tokens.css follows brand.config.ts. */
export function applyBrandPalette(
  target: HTMLElement = document.documentElement,
  config: BrandConfig = brand,
): void {
  target.style.setProperty('--brand-primary', config.palette.primary);
  target.style.setProperty('--brand-accent', config.palette.accent);
  target.style.setProperty('--brand-glass', config.palette.glass);
}
