type GonkLogoProps = {
  size?: number;
  className?: string;
  title?: string;
};

export function GonkLogo({ size = 36, className, title }: GonkLogoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      <rect width="64" height="64" rx="16" fill="#FFF6F1" />
      <rect x="1.15" y="1.15" width="61.7" height="61.7" rx="14.9" fill="none" stroke="#FF6B35" strokeWidth="2" />
      <rect x="45.55" y="8.3" width="1.8" height="8.8" rx="0.9" fill="#D5D0CB" />
      <path fill="#C4BEB8" d="M44.25 16.05h4.4v2.35c0 .58-.48 1.05-1.05 1.05h-2.3c-.58 0-1.05-.47-1.05-1.05Z" />
      <path fill="#D99280" d="M15.2 19.2 26.6 14.8 50.6 20.6 38.6 17.6Z" />
      <path fill="#8A3E32" d="M38.6 17.6 50.6 20.6 50.6 35.0 38.6 36.2Z" />
      <path fill="#C86A58" d="M15.2 19.2 38.6 17.6 38.6 36.2 14.0 37.6Z" />
      <path fill="#7C342C" d="M18.35 21.7c.1-.68.68-1.18 1.36-1.22l14.2-.92c.78-.05 1.42.54 1.42 1.32v7.9c0 .74-.58 1.34-1.32 1.38l-14.5.94c-.78.05-1.42-.54-1.42-1.32Z" />
      <path fill="#5A241E" d="M19.65 22.78c.08-.46.46-.84.94-.88l12.5-.82c.54-.04 1.02.38 1.02.94v6.4c0 .52-.4.98-.94 1.02l-12.75.84c-.54.04-1.02-.38-1.02-.94Z" />
      <rect x="22.15" y="24.1" width="2.15" height="2.15" rx="1.08" fill="#FF6B35" />
      <rect x="25.6" y="25.2" width="6.0" height="2.1" rx="0.4" fill="#F0C2B6" />
      <path fill="#6E3228" d="M41.15 22.7h6.7v2.5h-6.7z" />
      <path fill="#6E3228" d="M41.35 26.45h6.7v2.8h-6.7z" />
      <path fill="#B85A4A" d="M10.7 36.55 38.6 35.05 52.3 34.55 52.3 40.85 38.6 40.15 10.5 41.45Z" />
      <path fill="#8E4336" d="M10.5 39.85 38.6 38.55 52.3 39.15 52.3 42.35 38.6 41.85 10.35 42.85Z" />
      <path fill="#7A342C" d="M38.6 41.15 50.7 40.85 50.7 52.7 38.6 53.15Z" />
      <path fill="#A84C3E" d="M14.15 41.55 38.6 41.15 38.6 53.15 14.95 53.7Z" />
      <circle cx="19.55" cy="46.85" r="3.1" fill="#D0CBC6" />
      <circle cx="19.55" cy="46.85" r="1.48" fill="#8B847E" />
      <path fill="none" stroke="#8B847E" strokeWidth="0.7" d="M19.55 44.1v5.5M16.9 46.85h5.3" />
      <path fill="#8C3C30" d="M24.45 44.5h10.7v7.15H24.65Z" />
      <path fill="#3A241C" d="M20.35 52.85h6.15v3.65h-6.15z" />
      <path fill="#3A241C" d="M33.15 52.65h6.25v3.75h-6.25z" />
      <path fill="#2A1A14" d="M15.85 56.15h11.85l.78 2.05-1.08 1.48H14.75l-.84-1.48Z" />
      <path fill="#2A1A14" d="M31.15 55.95h12.4l1.08 2.1-1.12 1.48H30.15l-.88-1.48Z" />
    </svg>
  );
}
