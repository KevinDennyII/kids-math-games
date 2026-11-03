/** Lightweight SVG catch ball accent for Creature Quest Math. */

type MascotProps = {
  className?: string
  celebrate?: boolean
  size?: number
}

export function CatchBall({ className = '', celebrate = false, size = 56 }: MascotProps) {
  return (
    <svg
      className={`cq-mascot cq-ball ${celebrate ? 'is-cheer' : ''} ${className}`}
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" fill="#1a1a1a" />
      <path d="M4 32a28 28 0 0 1 56 0Z" fill="#ee1515" />
      <path d="M4 32a28 28 0 0 0 56 0Z" fill="#f7f7f7" />
      <rect x="4" y="28" width="56" height="8" fill="#1a1a1a" />
      <circle cx="32" cy="32" r="10" fill="#1a1a1a" />
      <circle cx="32" cy="32" r="6" fill="#f7f7f7" />
      <circle cx="32" cy="32" r="3" fill="#d0d0d0" />
    </svg>
  )
}
