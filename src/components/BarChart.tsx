interface BarChartProps {
  title: string;
  subtitle?: string;
  data: { label: string; value: number; hint?: string }[];
  /** 최대값 기준 비율 계산. 미지정 시 데이터 최대값 */
  max?: number;
  /** CSS color — 단일 시리즈 색 */
  color: string;
  /** 값 옆에 붙는 단위 설명 (툴팁용) */
  unit?: string;
}

/**
 * 수평 바 차트 (단일 시리즈 — 범례 없음, 값 직접 표기).
 * 마크: 얇은 바, 데이터 끝만 4px 라운드, 베이스라인 고정, hover 툴팁.
 */
export default function BarChart({
  title,
  subtitle,
  data,
  max,
  color,
  unit = "건",
}: BarChartProps) {
  const maxValue = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <section className="card p-5">
      <h2 className="font-semibold">{title}</h2>
      {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
      <div className="mt-4 space-y-2">
        {data.map((d) => (
          <div key={d.label} className="group relative flex items-center gap-3">
            <span className="w-36 shrink-0 text-sm text-ink-secondary truncate text-right">
              {d.label}
            </span>
            <div className="relative h-5 flex-1 border-l border-[var(--baseline)]">
              <div
                className="h-full rounded-r"
                style={{
                  width: `${(d.value / maxValue) * 100}%`,
                  background: color,
                  minWidth: d.value > 0 ? "3px" : "0",
                }}
              />
              <span className="pointer-events-none absolute left-1/2 -top-8 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded border border-[var(--border-hairline)] bg-[var(--surface)] px-2 py-1 text-xs shadow-sm group-hover:block">
                {d.label}: {d.value}
                {unit}
                {d.hint ? ` · ${d.hint}` : ""}
              </span>
            </div>
            <span className="w-8 shrink-0 text-sm tabular-nums text-ink-secondary">
              {d.value}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
