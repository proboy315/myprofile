import type { DayCount } from "@/lib/analytics";

/** A simple bar chart drawn as SVG, so it needs no chart library. */
export function Bars({
  data,
  label,
  height = 120,
}: {
  data: DayCount[];
  label: string;
  height?: number;
}) {
  const max = Math.max(...data.map((row) => row.value), 1);
  const width = 640;
  const gap = 2;
  const bar = (width - gap * (data.length - 1)) / data.length;
  const peak = data.reduce((a, b) => (b.value > a.value ? b : a), data[0]);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${label}: highest ${peak.value} on ${peak.day}`}
        className="w-full"
        preserveAspectRatio="none"
        style={{ height }}
      >
        {data.map((row, i) => {
          const h = Math.max((row.value / max) * (height - 8), row.value ? 2 : 0);
          return (
            <rect
              key={row.day}
              x={i * (bar + gap)}
              y={height - h}
              width={bar}
              height={h}
              rx={1.5}
              className="fill-accent"
            >
              <title>
                {row.day}: {row.value}
              </title>
            </rect>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex justify-between text-[0.9375rem] text-muted">
        <span>{data[0]?.day}</span>
        <span>
          {data.reduce((sum, row) => sum + row.value, 0)} in 30 days
        </span>
        <span>{data[data.length - 1]?.day}</span>
      </figcaption>
    </figure>
  );
}
