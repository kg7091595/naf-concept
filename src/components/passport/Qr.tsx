import { encode } from "uqr";

/** A QR code drawn on the server as one SVG path, always dark on white so phones can read it. */
export function Qr({ url, label }: { url: string; label: string }) {
  const { data, size } = encode(url, { ecc: "M", border: 3 });
  const d = data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <svg className="qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={d} fill="#071c1a" />
    </svg>
  );
}
