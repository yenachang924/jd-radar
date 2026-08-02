/**
 * 수집된 공고(data/jobs.json + data/manual-jobs.json)에서 역량 키워드를
 * 추출·정규화하고 6개 축으로 집계한다.
 *
 * 실행: npm run analyze
 * 출력: data/analysis.json + 콘솔 커버리지 리포트(사전 보강용 미매칭 bullet 목록)
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { matchKeywords } from "../src/lib/keywords";
import { AXES } from "../src/lib/types";
import type {
  AnalysisFile,
  Axis,
  Job,
  JobAnalysis,
  JobsFile,
  KeywordHit,
  SectionKey,
} from "../src/lib/types";

const DATA_DIR = join(process.cwd(), "data");

function loadJobs(): Job[] {
  const main = JSON.parse(
    readFileSync(join(DATA_DIR, "jobs.json"), "utf-8"),
  ) as JobsFile;
  let manual: Job[] = [];
  const manualPath = join(DATA_DIR, "manual-jobs.json");
  if (existsSync(manualPath)) {
    manual = (JSON.parse(readFileSync(manualPath, "utf-8")) as JobsFile).jobs;
  }
  return [...main.jobs, ...manual];
}

const SECTION_KEYS: SectionKey[] = ["responsibilities", "qualifications", "preferred"];

function analyzeJob(job: Job): {
  analysis: JobAnalysis;
  qualBullets: number;
  qualBulletsMatched: number;
  unmatchedQualBullets: string[];
} {
  const hits = new Map<string, KeywordHit>();
  let qualBullets = 0;
  let qualBulletsMatched = 0;
  const unmatchedQualBullets: string[] = [];

  for (const section of SECTION_KEYS) {
    for (const bullet of job.sections[section]) {
      const rules = matchKeywords(bullet);
      if (section === "qualifications") {
        qualBullets++;
        if (rules.length > 0) qualBulletsMatched++;
        else unmatchedQualBullets.push(bullet);
      }
      for (const rule of rules) {
        const existing = hits.get(rule.keyword);
        if (existing) {
          if (!existing.sections.includes(section)) existing.sections.push(section);
        } else {
          hits.set(rule.keyword, {
            keyword: rule.keyword,
            axis: rule.axis,
            sections: [section],
          });
        }
      }
    }
  }

  const keywords = [...hits.values()];
  const axes = [...new Set(keywords.map((k) => k.axis).filter((a): a is Axis => a !== null))];
  return {
    analysis: { jobId: job.id, keywords, axes },
    qualBullets,
    qualBulletsMatched,
    unmatchedQualBullets,
  };
}

function emptyAxisCounts(): Record<Axis, number> {
  return Object.fromEntries(AXES.map((a) => [a, 0])) as Record<Axis, number>;
}

function main() {
  const jobs = loadJobs();
  const perJob: JobAnalysis[] = [];
  const axisCounts = emptyAxisCounts();
  const companyAxisMatrix: Record<string, Record<Axis, number>> = {};
  const companyJobCounts: Record<string, number> = {};
  const keywordCounter = new Map<string, { axis: Axis | null; count: number }>();

  let totalQualBullets = 0;
  let totalQualMatched = 0;
  const allUnmatched: string[] = [];

  for (const job of jobs) {
    const { analysis, qualBullets, qualBulletsMatched, unmatchedQualBullets } =
      analyzeJob(job);
    perJob.push(analysis);
    totalQualBullets += qualBullets;
    totalQualMatched += qualBulletsMatched;
    allUnmatched.push(...unmatchedQualBullets);

    const label = job.companyLabel;
    companyJobCounts[label] = (companyJobCounts[label] ?? 0) + 1;
    companyAxisMatrix[label] ??= emptyAxisCounts();
    for (const axis of analysis.axes) {
      axisCounts[axis]++;
      companyAxisMatrix[label][axis]++;
    }
    for (const hit of analysis.keywords) {
      const entry = keywordCounter.get(hit.keyword) ?? { axis: hit.axis, count: 0 };
      entry.count++;
      keywordCounter.set(hit.keyword, entry);
    }
  }

  const coverage = totalQualBullets ? totalQualMatched / totalQualBullets : 0;
  const unparsedRatio = jobs.length
    ? jobs.filter((j) => j.unparsed).length / jobs.length
    : 0;

  const file: AnalysisFile = {
    generatedAt: new Date().toISOString(),
    totalJobs: jobs.length,
    coverage,
    unparsedRatio,
    axisCounts,
    companyAxisMatrix,
    companyJobCounts,
    keywordCounts: [...keywordCounter.entries()]
      .map(([keyword, { axis, count }]) => ({ keyword, axis, count }))
      .sort((a, b) => b.count - a.count),
    perJob,
  };

  writeFileSync(join(DATA_DIR, "analysis.json"), JSON.stringify(file, null, 2), "utf-8");

  // ── 리포트 ──
  console.log(`공고 수: ${jobs.length}건 (KPI: 30건 이상 ${jobs.length >= 30 ? "✓" : "✗"})`);
  console.log(
    `정규화 커버리지: ${(coverage * 100).toFixed(1)}% (자격요건 bullet ${totalQualMatched}/${totalQualBullets}, KPI 80% ${coverage >= 0.8 ? "✓" : "✗"})`,
  );
  console.log(
    `파싱 실패율: ${(unparsedRatio * 100).toFixed(1)}% (KPI 10% 미만 ${unparsedRatio < 0.1 ? "✓" : "✗"})`,
  );
  console.log("\n축별 등장 공고 수:");
  for (const axis of AXES) console.log(`  ${axis}: ${axisCounts[axis]}`);

  if (allUnmatched.length > 0) {
    console.log(`\n미매칭 자격요건 bullet (${allUnmatched.length}건, 사전 보강 대상) 상위 20:`);
    for (const b of allUnmatched.slice(0, 20)) console.log(`  - ${b.slice(0, 90)}`);
  }
}

main();
