import type { GradeSlice } from '@/bridge/mockClassReportData';

function slicePath(cx: number, cy: number, r: number, a0Deg: number, a1Deg: number): string {
  const rad = (d: number) => (d * Math.PI) / 180;
  const x0 = cx + r * Math.cos(rad(a0Deg));
  const y0 = cy + r * Math.sin(rad(a0Deg));
  const x1 = cx + r * Math.cos(rad(a1Deg));
  const y1 = cy + r * Math.sin(rad(a1Deg));
  const large = a1Deg - a0Deg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

export function ClassReportPieChart({ slices, size = 200 }: { slices: GradeSlice[]; size?: number }) {
  const total = slices.reduce((a, s) => a + s.count, 0);
  if (total <= 0) return null;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.38;
  let angle = -90;

  const paths = slices.map((s) => {
    const span = (s.count / total) * 360;
    const a0 = angle;
    const a1 = angle + span;
    angle = a1;
    const d = slicePath(cx, cy, r, a0, a1);
    return { d, color: s.color, key: s.band };
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="class-report-pie__svg"
      aria-hidden
    >
      {paths.map((p) => (
        <path key={p.key} d={p.d} fill={p.color} stroke="#fff" strokeWidth={1.5} />
      ))}
    </svg>
  );
}
