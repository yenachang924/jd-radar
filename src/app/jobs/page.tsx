"use client";

import { useMemo, useState } from "react";
import { allJobs, analysisByJobId } from "../../lib/data";
import { AXES, type Axis } from "../../lib/types";

const COMPANY_FILTERS = [
  { key: "all", label: "전체" },
  { key: "toss", label: "토스" },
  { key: "daangn", label: "당근" },
  { key: "manual", label: "수동 추가" },
];

export default function JobsPage() {
  const [company, setCompany] = useState("all");
  const [axis, setAxis] = useState<Axis | "all">("all");

  const filtered = useMemo(
    () =>
      allJobs.filter((job) => {
        if (company !== "all" && job.company !== company) return false;
        if (axis !== "all") {
          const a = analysisByJobId.get(job.id);
          if (!a || !a.axes.includes(axis)) return false;
        }
        return true;
      }),
    [company, axis],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">공고 목록</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          요건은 정규화된 키워드로만 요약해요. 전체 내용은 원문 링크에서
          확인하세요.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {COMPANY_FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setCompany(f.key)}
            className={`rounded-full border px-3 py-1 transition-colors ${
              company === f.key
                ? "border-transparent bg-foreground text-background"
                : "border-[var(--border-hairline)] bg-surface text-ink-secondary hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-[var(--baseline)]" />
        <select
          value={axis}
          onChange={(e) => setAxis(e.target.value as Axis | "all")}
          className="rounded border border-[var(--border-hairline)] bg-surface px-2 py-1 text-sm"
        >
          <option value="all">모든 역량 축</option>
          {AXES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <span className="ml-auto text-xs text-ink-muted">
          {filtered.length}건
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((job) => {
          const a = analysisByJobId.get(job.id);
          const qualKeywords =
            a?.keywords.filter((k) => k.sections.includes("qualifications")) ?? [];
          const prefKeywords =
            a?.keywords.filter(
              (k) =>
                k.sections.includes("preferred") &&
                !k.sections.includes("qualifications"),
            ) ?? [];
          return (
            <article key={job.id} className="card flex flex-col gap-3 p-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-ink-muted">
                  <span className="font-medium text-ink-secondary">
                    {job.companyLabel}
                  </span>
                  <span>·</span>
                  <span>{job.category}</span>
                  {job.unparsed && (
                    <span className="rounded bg-[var(--gridline)] px-1.5 py-0.5">
                      파싱 실패
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-semibold leading-snug">{job.title}</h2>
              </div>

              {a && a.axes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {a.axes.map((ax) => (
                    <span
                      key={ax}
                      className="rounded-full border border-[var(--seq-300)] px-2 py-0.5 text-xs text-ink-secondary"
                    >
                      {ax}
                    </span>
                  ))}
                </div>
              )}

              {qualKeywords.length > 0 && (
                <div className="text-xs">
                  <p className="mb-1 text-ink-muted">자격요건 키워드</p>
                  <div className="flex flex-wrap gap-1">
                    {qualKeywords.map((k) => (
                      <span
                        key={k.keyword}
                        className="rounded bg-[var(--gridline)] px-1.5 py-0.5 text-ink-secondary"
                      >
                        {k.keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {prefKeywords.length > 0 && (
                <div className="text-xs">
                  <p className="mb-1 text-ink-muted">우대사항 키워드</p>
                  <div className="flex flex-wrap gap-1">
                    {prefKeywords.map((k) => (
                      <span
                        key={k.keyword}
                        className="rounded border border-[var(--gridline)] px-1.5 py-0.5 text-ink-muted"
                      >
                        {k.keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto flex items-center justify-between pt-1 text-xs">
                <span className="text-ink-muted">수집 {job.collectedAt}</span>
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-series-1 hover:underline"
                >
                  원문 보기 ↗
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
