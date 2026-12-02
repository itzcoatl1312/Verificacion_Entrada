const sonrisa = [
  [73, 155, 10], [83, 165, 10], [93, 175, 10], [103, 180, 10], [113, 183, 10],
  [123, 180, 10], [133, 175, 10], [143, 165, 10], [153, 155, 10],
];

const pecas = [
  [44, 139, 10], [64, 131, 9], [83, 143, 10], [105, 126, 8], [125, 137, 10],
  [146, 119, 9], [168, 133, 10], [187, 115, 8], [53, 169, 10], [75, 180, 8],
  [156, 172, 10], [181, 164, 9],
];

export default function LogoQR({ className = "" }) {
  return (
    <svg
      viewBox="25 25 190 190"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="25" y="25" width="190" height="190" rx="35" fill="#20251f" />

      <g className="logo-ojo">
        <rect x="43" y="43" width="65" height="65" rx="7" fill="#f4f0e7" />
        <rect x="54" y="54" width="43" height="43" rx="4" fill="#20251f" />
        <rect x="65" y="65" width="21" height="21" rx="3" fill="#f4f0e7" />
      </g>
      <g className="logo-ojo" style={{ animationDelay: "0.12s" }}>
        <rect x="137" y="44" width="58" height="58" rx="5" fill="#f4f0e7" />
        <rect x="147" y="54" width="38" height="38" rx="3" fill="#20251f" />
        <rect x="157" y="64" width="18" height="18" rx="2" fill="#f4f0e7" />
      </g>

      <g fill="#f4f0e7">
        {pecas.map(([x, y, s], i) => (
          <rect
            key={`p${i}`}
            x={x}
            y={y}
            width={s}
            height={s}
            className="logo-modulo"
            style={{ "--i": 9 + i }}
          />
        ))}
        {sonrisa.map(([x, y, s], i) => (
          <rect
            key={`s${i}`}
            x={x}
            y={y}
            width={s}
            height={s}
            className="logo-modulo"
            style={{ "--i": i }}
          />
        ))}
      </g>
    </svg>
  );
}
