type GonkLogoProps = {
  size?: number;
  className?: string;
  title?: string;
};

export function GonkLogo({ size = 36, className, title }: GonkLogoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      <rect width="32" height="32" rx="8" fill="#FFF6F1" />
      <rect x="0.7" y="0.7" width="30.6" height="30.6" rx="7.4" fill="none" stroke="#FF6B35" strokeWidth="1.2" />
      <rect x="14.7" y="2.85" width="2.6" height="2.05" rx="0.7" fill="#1E2430" />
      <path fill="#1E2430" d="M12.15 5.55c0-.5.4-.9.9-.9h5.9c.5 0 .9.4.9.9v1.15h-7.7V5.55Z" />
      <path fill="#1E2430" d="M9.05 7.55 11.2 6.35h9.6l2.15 1.2 1.15 6.55H7.9L9.05 7.55Z" />
      <rect x="6.15" y="13.85" width="19.7" height="2.7" rx="0.75" fill="#2C3546" />
      <rect x="7.35" y="14.85" width="17.3" height="0.7" rx="0.35" fill="#151A24" />
      <path fill="#1E2430" d="M7.85 16.35h16.3l.55 5.55c.06.62-.42 1.18-1.05 1.18H8.35c-.63 0-1.11-.56-1.05-1.18l.55-5.55Z" />
      <rect x="10.15" y="22.85" width="3.7" height="3.05" rx="0.7" fill="#1E2430" />
      <rect x="18.15" y="22.85" width="3.7" height="3.05" rx="0.7" fill="#1E2430" />
      <rect x="9.05" y="25.55" width="5.55" height="2.25" rx="0.8" fill="#1E2430" />
      <rect x="17.4" y="25.55" width="5.55" height="2.25" rx="0.8" fill="#1E2430" />
      <rect x="9.15" y="8.55" width="7.55" height="3.7" rx="0.85" fill="#12161F" />
      <rect x="9.7" y="9.1" width="6.45" height="2.6" rx="0.6" fill="#FF6B35" />
      <circle cx="19.15" cy="10.35" r="1.05" fill="#FF6B35" />
      <circle cx="21.55" cy="10.35" r="1.05" fill="#FF6B35" />
    </svg>
  );
}
