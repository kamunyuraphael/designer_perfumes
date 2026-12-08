interface Props {
  tint: string
  code: string
  className?: string
}

// The CSS bottle from the design, used as the product picture until real photos exist
export default function PerfumeBottle({ tint, code, className = '' }: Props) {
  return (
    <div className={`bottle-scene ${className}`} style={{ backgroundColor: tint }} role="img" aria-label={`Mini Spectra bottle number ${code}`}>
      <div className="bottle-shadow" />
      <div className="bottle">
        <div className="bottle-cap" />
        <div className="bottle-neck" />
        <div className="bottle-glass">
          <div className="bottle-label">
            <span>MINI</span>
            <strong>{code}</strong>
            <small>SPECTRA</small>
          </div>
        </div>
      </div>
    </div>
  )
}
