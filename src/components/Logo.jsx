// Text-based SVG wordmark. Replace with the real brand SVG when available
// (keep the viewBox ratio ~ 7.6:1 or adjust width/height props).
export default function Logo({ className = "", height = 22, title = "LeosTrend" }) {
  const width = Math.round(height * 7.6);
  return (
    <svg
      className={`brand-wordmark ${className}`.trim()}
      width={width}
      height={height}
      viewBox="0 0 380 50"
      role="img"
      aria-label={title}
      focusable="false"
    >
      <title>{title}</title>
      <text
        x="190"
        y="38"
        textAnchor="middle"
        fontFamily="'Cinzel', 'Times New Roman', serif"
        fontWeight="700"
        fontSize="40"
        letterSpacing="9"
        fill="currentColor"
      >
        LEOSTREND
      </text>
    </svg>
  );
}
