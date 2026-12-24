import { useBrand } from '@/config/useBrand';

interface LogoProps {
  size?: number;
}

/**
 * Swappable logo slot. If brand.logo is set it renders that image,
 * otherwise a generic placeholder shape (a stepped tower mark).
 */
export function Logo({ size = 28 }: LogoProps) {
  const { logo, companyName } = useBrand();
  if (logo) {
    return <img src={logo} alt={companyName} width={size} height={size} />;
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label={`${companyName} logo placeholder`}
    >
      <rect x="2" y="2" width="28" height="28" rx="6" fill="var(--brand-accent)" opacity="0.18" />
      <rect x="7" y="17" width="5" height="9" fill="var(--brand-accent)" />
      <rect x="13.5" y="11" width="5" height="15" fill="var(--brand-accent)" />
      <rect x="20" y="6" width="5" height="20" fill="var(--brand-glass)" />
    </svg>
  );
}
