export function BrandMark({ compact = false, className = '' }) {
  return <div className={`brand-mark ${className}`} aria-label="NOVA Market">
    <span className="brand-symbol" aria-hidden="true">N</span>
    {!compact && <span className="brand-wordmark"><strong>NOVA</strong><small>MARKET</small></span>}
  </div>
}

export function SwooshMark() {
  return <span className="brand-edition" aria-label="Everyday goods">EVERYDAY<br/>GOODS</span>
}
