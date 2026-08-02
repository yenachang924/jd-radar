"use client";

import { useMemo, useState } from "react";
import { matchKeywords } from "../../lib/keywords";
import { parsePlainText } from "../../lib/parse";

/**
 * 수동 공고 추가 — API가 없거나 차단된 회사의 공고 텍스트를 붙여넣으면
 * 동일한 파서·키워드 사전으로 분석 결과를 미리 보여주고,
 * data/manual-jobs.json의 jobs 배열에 붙여넣을 JSON을 만들어 준다.
 */

export default function AddPage() {
  const [company, setCompany] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => (text.trim() ? parsePlainText(text) : null), [text]);

  const keywordPreview = useMemo(() => {
    if (!parsed) return [];
    const all = [
      ...parsed.responsibilities,
      ...parsed.qualifications,
      ...parsed.preferred,
    ];
    const set = new Map<string, string | null>();
    for (const bullet of all)
      for (const rule of matchKeywords(bullet)) set.set(rule.keyword, rule.axis);
    return [...set.entries()];
  }, [parsed]);

  const snippet = useMemo(() => {
    if (!parsed || !title.trim()) return "";
    const id = `manual-${Date.now()}`;
    return JSON.stringify(
      {
        id,
        company: "manual",
        companyLabel: company.trim() || "수동",
        sourceId: id,
        title: title.trim(),
        category: "Backend",
        url: url.trim(),
        collectedAt: new Date().toISOString().slice(0, 10),
        sections: {
          responsibilities: parsed.responsibilities,
          qualifications: parsed.qualifications,
          preferred: parsed.preferred,
        },
        unparsed: parsed.unparsed,
      },
      null,
      2,
    );
  }, [parsed, title, company, url]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">공고 수동 추가</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          수집 API가 없는 회사의 공고는 텍스트를 붙여넣어 같은 기준으로
          분석해요. 생성된 JSON을 <code>data/manual-jobs.json</code>의{" "}
          <code>jobs</code> 배열에 추가하고 <code>npm run analyze</code>를 다시
          실행하면 대시보드에 반영돼요.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="회사명 (예: 카카오페이)"
          className="rounded border border-[var(--border-hairline)] bg-surface p-2 text-sm"
        />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="공고 제목 *"
          className="rounded border border-[var(--border-hairline)] bg-surface p-2 text-sm"
        />
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="원문 URL"
          className="rounded border border-[var(--border-hairline)] bg-surface p-2 text-sm"
        />
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        placeholder={
          "공고 본문을 붙여넣으세요. 섹션 제목(주요 업무 / 자격 요건 / 우대 사항)과 - 로 시작하는 항목을 인식해요.\n\n주요 업무\n- 결제 서버 개발\n자격 요건\n- Kotlin/Spring 경험\n우대 사항\n- 대용량 트래픽 처리 경험"
        }
        className="w-full rounded border border-[var(--border-hairline)] bg-surface p-3 font-mono text-sm"
      />

      {parsed && (
        <section className="card space-y-4 p-5">
          <h2 className="font-semibold">분석 미리보기</h2>
          <div className="grid gap-4 text-sm sm:grid-cols-3">
            {(
              [
                ["주요 업무", parsed.responsibilities],
                ["자격 요건", parsed.qualifications],
                ["우대 사항", parsed.preferred],
              ] as const
            ).map(([label, bullets]) => (
              <div key={label}>
                <p className="text-xs text-ink-muted">
                  {label} — {bullets.length}개 항목 인식
                </p>
              </div>
            ))}
          </div>
          {keywordPreview.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {keywordPreview.map(([kw, axis]) => (
                <span
                  key={kw}
                  className={`rounded px-2 py-0.5 text-xs ${
                    axis
                      ? "bg-[var(--seq-100)] text-[#0d366b]"
                      : "bg-[var(--gridline)] text-ink-secondary"
                  }`}
                  title={axis ?? "기술 스택"}
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
          {parsed.unparsed && (
            <p className="text-xs text-[var(--seq2)]">
              섹션을 인식하지 못했어요 — 섹션 제목(자격 요건 등)이 들어가도록
              붙여넣어 주세요.
            </p>
          )}
        </section>
      )}

      {snippet && (
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">manual-jobs.json에 추가할 JSON</h2>
            <button
              onClick={() => {
                navigator.clipboard.writeText(snippet).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                });
              }}
              className="rounded border border-[var(--border-hairline)] px-3 py-1 text-sm text-ink-secondary hover:text-foreground"
            >
              {copied ? "복사됨 ✓" : "복사"}
            </button>
          </div>
          <pre className="mt-3 max-h-64 overflow-auto rounded bg-background p-3 text-xs">
            {snippet}
          </pre>
        </section>
      )}
    </div>
  );
}
