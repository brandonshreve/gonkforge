type GonkLogoProps = {
  size?: number;
  className?: string;
  title?: string;
};

export function GonkLogo({ size = 36, className, title }: GonkLogoProps) {
  return (
    <img
      className={className}
      src="/gonk-mark.png"
      width={size}
      height={size}
      alt={title ?? ""}
      aria-hidden={title ? undefined : true}
      draggable={false}
    />
  );
}
