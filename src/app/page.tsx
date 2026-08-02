import BarChart from "../components/BarChart";
import { analysis } from "../lib/data";
import { KEYWORD_RULES } from "../lib/keywords";
import { AXES } from "../lib/types";

const SOFT_KEYWORDS = new Set(
  KEYWORD_RULES.filter((r) => r.soft).map((r) => r.keyword),
);

function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="card p-5">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-secondary">{hint}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const axisData = AXES.map((axis) => ({
    label: axis,
    value: analysis.axisCounts[axis],
    hint: `${((analysis.axisCounts[axis] / analysis.totalJobs) * 100).toFixed(0)}%의 공고에 등장`,
  })).sort((a, b) => b.value - a.value);

  const stackData = analysis.keywordCounts
    .filter((k) => k.axis === null && !SOFT_KEYWORDS.has(k.keyword))
    .slice(0, 10)
    .map((k) => ({ label: k.keyword, value: k.count }));

  const companies = Object.entries(analysis.companyJobCounts)
    .map(([label, count]) => `${label} ${count}`)
    .join(" · ");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          개발자 인재상 대시보드
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          토스·당근 Backend/Server 공고의 자격요건·우대사항을 6개 역량 축으로
          정규화한 결과예요. JD 역설계(Working Backward 1단계)의 출발점.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile
          label="수집 공고"
          value={`${analysis.totalJobs}건`}
          hint={companies}
        />
        <StatTile
          label="정규화 커버리지"
          value={`${(analysis.coverage * 100).toFixed(0)}%`}
          hint="자격요건 bullet 중 키워드 매칭 비율"
        />
        <StatTile
          label="파싱 실패율"
          value={`${(analysis.unparsedRatio * 100).toFixed(1)}%`}
          hint="섹션 추출 실패 공고 비율"
        />
        <StatTile
          label="분석 기준일"
          value={analysis.generatedAt.slice(0, 10)}
          hint="npm run collect로 재수집"
        />
      </div>

      <BarChart
        title="역량 축별 등장 공고 수"
        subtitle="공고의 자격요건·우대사항·주요업무에서 해당 축 키워드가 1개 이상 등장한 공고 수"
        data={axisData}
        color="var(--seq-450)"
      />

      <BarChart
        title="기술 스택 Top 10"
        subtitle="역량 축과 별개로 집계한 언어·인프라 스택 키워드 (등장 공고 수)"
        data={stackData}
        color="var(--seq2)"
      />
    </div>
  );
}
