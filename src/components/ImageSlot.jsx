// Menampilkan foto; jika belum ada, tampilkan placeholder yang jelas (bukan foto palsu).
export default function ImageSlot({ src, alt, className = '', eager = false, width, height, srcSet, sizes }) {
  if (src) {
    return <img className={`image-slot ${className}`} src={src} srcSet={srcSet} sizes={sizes} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />
  }
  return (
    <div className={`image-slot image-slot--empty ${className}`} role="img" aria-label={`${alt} — foto belum tersedia`}>
      <svg viewBox="0 0 80 80" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <circle cx="40" cy="30" r="5" />
        <path d="M40 25c-3-9 3-15 0-19-3 4 3 10 0 19Zm0 10c-3 9 3 15 0 19m-10-24c-9-3-15 3-19 0 4-3 10 3 19 0Zm20 0c9-3 15 3 19 0-4-3-10 3-19 0ZM33 33c-7-6-8-13-12-14 0 5 4 11 12 14Zm14 0c7-6 8-13 12-14 0 5-4 11-12 14ZM40 40v34M40 60c-8-2-12-8-12-8M40 66c7-2 11-7 11-7" />
      </svg>
      <span>Foto belum tersedia</span>
    </div>
  )
}
