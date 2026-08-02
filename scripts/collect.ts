/**
 * 토스·당근 채용 공고 수집 스크립트.
 *
 * 두 소스 모두 각 사 커리어 페이지가 직접 사용하는 공개 JSON API(Greenhouse 포맷)를
 * 사용한다 — HTML 크롤링 없음. robots.txt 확인 완료(2026-08). 요청 간격 1초.
 *
 * 실행: npm run collect
 * 출력: data/jobs.json
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { parsePlainText, parseSections } from "../src/lib/parse";
import type { Job, JobsFile } from "../src/lib/types";

const TOSS_LIST = "https://api-public.toss.im/api/v3/ipd-eggnog/career/jobs";
const TOSS_DETAIL = (id: number | string) =>
  `https://api-public.toss.im/api/v3/ipd-eggnog/career/jobs/${id}`;
const DAANGN_LIST = "https://boards-api.greenhouse.io/v1/boards/daangn/jobs";
const DAANGN_DETAIL = (id: number | string) =>
  `https://boards-api.greenhouse.io/v1/boards/daangn/jobs/${id}?content=true`;

const REQUEST_INTERVAL_MS = 1000;
const UA = "jd-radar/0.1 (personal study tool; contact: oycshare@gmail.com)";

/** Backend/Server/Full-stack 직군 필터 */
const TITLE_PATTERN = /server|backend|back-end|node\.?js|full[\s-]?stack/i;
/** 당근 "Software Engineer, X" 제목에서 제외할 비백엔드 직군 */
const EXCLUDE_PATTERN = /frontend|front-end|ios|android|machine learning|\bml\b|data|security|qa\b/i;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  content?: string;
  metadata?: { name: string; value: string | string[] | null }[];
  departments?: { name: string }[];
}

function metaValue(job: GreenhouseJob, nameIncludes: string): string {
  const m = job.metadata?.find((x) => x.name?.includes(nameIncludes));
  if (!m || m.value == null) return "";
  return Array.isArray(m.value) ? m.value.join(", ") : String(m.value);
}

async function collectToss(today: string): Promise<Job[]> {
  console.log("[toss] 목록 조회…");
  const list = (await getJson(TOSS_LIST)) as { success: GreenhouseJob[] };
  const all = list.success;

  const targets = all.filter((j) => {
    const category = metaValue(j, "Job Category");
    return category === "Backend" || TITLE_PATTERN.test(j.title);
  });
  console.log(`[toss] 전체 ${all.length}건 중 대상 ${targets.length}건`);

  const jobs: Job[] = [];
  for (const [i, item] of targets.entries()) {
    await sleep(REQUEST_INTERVAL_MS);
    try {
      const detail = (await getJson(TOSS_DETAIL(item.id))) as {
        success: GreenhouseJob;
      };
      const job = detail.success;
      // JD 위치가 두 갈래: 보통은 content(HTML)에 있지만, 일부 공고는
      // content가 "#LI-DNI" 뿐이고 실제 JD가 메타데이터에 마크다운으로 있다.
      let sections = parseSections(job.content ?? "");
      if (sections.unparsed) {
        const md = metaValue(job, "Job Description");
        if (md) sections = parsePlainText(md);
      }
      jobs.push({
        id: `toss-${job.id}`,
        company: "toss",
        companyLabel: "토스",
        sourceId: String(job.id),
        title: job.title,
        category: metaValue(job, "Job Category") || "기타",
        url: job.absolute_url,
        collectedAt: today,
        sections: {
          responsibilities: sections.responsibilities,
          qualifications: sections.qualifications,
          preferred: sections.preferred,
        },
        unparsed: sections.unparsed,
      });
      console.log(`[toss] (${i + 1}/${targets.length}) ${job.title}${sections.unparsed ? "  ⚠ unparsed" : ""}`);
    } catch (e) {
      console.warn(`[toss] ${item.id} 실패: ${(e as Error).message}`);
    }
  }
  return jobs;
}

async function collectDaangn(today: string): Promise<Job[]> {
  console.log("[daangn] 목록 조회…");
  const list = (await getJson(DAANGN_LIST)) as { jobs: GreenhouseJob[] };
  const all = list.jobs;

  const targets = all.filter(
    (j) =>
      (TITLE_PATTERN.test(j.title) || /software engineer/i.test(j.title)) &&
      !EXCLUDE_PATTERN.test(j.title),
  );
  console.log(`[daangn] 전체 ${all.length}건 중 대상 ${targets.length}건`);

  const jobs: Job[] = [];
  for (const [i, item] of targets.entries()) {
    await sleep(REQUEST_INTERVAL_MS);
    try {
      const job = (await getJson(DAANGN_DETAIL(item.id))) as GreenhouseJob;
      const sections = parseSections(job.content ?? "");
      jobs.push({
        id: `daangn-${job.id}`,
        company: "daangn",
        companyLabel: "당근",
        sourceId: String(job.id),
        title: job.title,
        category: job.departments?.[0]?.name || "기타",
        url: `https://careers.daangn.com/jobs/role/${job.id}/`,
        collectedAt: today,
        sections: {
          responsibilities: sections.responsibilities,
          qualifications: sections.qualifications,
          preferred: sections.preferred,
        },
        unparsed: sections.unparsed,
      });
      console.log(`[daangn] (${i + 1}/${targets.length}) ${job.title}${sections.unparsed ? "  ⚠ unparsed" : ""}`);
    } catch (e) {
      console.warn(`[daangn] ${item.id} 실패: ${(e as Error).message}`);
    }
  }
  return jobs;
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const toss = await collectToss(today);
  const daangn = await collectDaangn(today);

  const file: JobsFile = {
    generatedAt: new Date().toISOString(),
    jobs: [...toss, ...daangn],
  };

  const outDir = join(process.cwd(), "data");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "jobs.json"), JSON.stringify(file, null, 2), "utf-8");

  const unparsed = file.jobs.filter((j) => j.unparsed).length;
  console.log(
    `\n완료: ${file.jobs.length}건 저장 (토스 ${toss.length} + 당근 ${daangn.length}), unparsed ${unparsed}건 → data/jobs.json`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
