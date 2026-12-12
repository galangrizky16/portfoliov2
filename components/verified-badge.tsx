/* Centang terverifikasi: lingkaran aksen dengan goresan putih, seperti
   lencana biru di profil TikTok. Warnanya ikut `currentColor`, jadi tema
   gelap otomatis memakai aksen yang lebih terang. */
type VerifiedBadgeProps = {
  className?: string;
  size?: number;
  label?: string;
};

export default function VerifiedBadge({
  className,
  size = 14,
  label = "Terverifikasi",
}: VerifiedBadgeProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={label}
      focusable="false"
    >
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path
        d="M7.1 12.4l3.2 3.2 6.6-6.7"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
