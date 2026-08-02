import { analysis } from "../../lib/data";
import { AXES } from "../../lib/types";

/**
 * 회사 × 역량 축 히트맵.
 * 값 = 해당 회사 공고 중 그 축이 등장한 비율(%). 시퀀셜 블루 램프.
 */

const RAMP = [
  "transparent",
  "var(--seq-100)",
  "var(--seq-200)",
  "var(--seq-300)",
  "var(--seq-400)",
  "var(--seq-550)",
];

function cellColor(ratio: number): { bg: string; dark: boolean } {
  if (ratio <= 0) return { bg: RAMP[0], dark: false };
  if (ratio < 0.2) return { bg: RAMP[1], dark: false };
  if (ratio < 0.4) return { bg: RAMP[2], dark: false };
  if (ratio < 0.6) return { bg: RAMP[3], dark: false };
  if (ratio < 0.8) return { bg: RAMP[4], dark: true };
  return { bg: RAMP[5], dark: true };
}

export default function MatrixPage() {
  const companies = Object.keys(analysis.companyAxisMatrix);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">회사 × 역량 매트릭스</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          각 회사 공고 중 해당 역량 축이 등장한 비율. 진할수록 그 회사가 더
          일관되게 요구하는 역량이에요.
        </p>
      </div>

      <div className="card overflow-x-auto p-5">
        <table className="w-full min-w-[560px] border-separate border-spacing-0.5 text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left font-medium text-ink-muted">역량 축</th>
              {companies.map((c) => (
                <th key={c} className="p-2 text-center font-medium text-ink-muted">
                  {c}
                  <span className="ml-1 font-normal">
                    ({analysis.companyJobCounts[c]})
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AXES.map((axis) => (
              <tr key={axis}>
                <td className="p-2 text-ink-secondary">{axis}</td>
                {companies.map((c) => {
                  const count = analysis.companyAxisMatrix[c][axis];
                  const total = analysis.companyJobCounts[c] || 1;
                  const ratio = count / total;
                  const { bg, dark } = cellColor(ratio);
                  return (
                    <td key={c} className="p-0">
                      <div
                        className="flex h-12 items-center justify-center rounded"
                        style={{
                          background: bg,
                          color: dark ? "#ffffff" : "var(--foreground)",
                        }}
                        title={`${c} · ${axis}: ${count}건 / ${total}건`}
                      >
                        <span className="tabular-nums">
                          {(ratio * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
          <span>0%</span>
          {RAMP.slice(1).map((c) => (
            <span
              key={c}
              className="inline-block h-3 w-6 rounded-sm"
              style={{ background: c }}
            />
          ))}
          <span>100%</span>
        </p>
      </div>
    </div>
  );
}
