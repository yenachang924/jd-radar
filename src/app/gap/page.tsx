"use client";

import { useEffect, useState } from "react";
import { analysis } from "../../lib/data";
import { AXES, type Axis } from "../../lib/types";

/**
 * 내 갭 체크리스트 — 역량 축마다 "내 증거"(프로젝트 ADR·글·코드 링크)를
 * 채워 넣는 화면. localStorage에 저장되며 JSON으로 내보내기/가져오기 가능.
 */

type EvidenceStatus = "none" | "wip" | "proven";

interface AxisEvidence {
  status: EvidenceStatus;
  links: string;
  note: string;
}

type GapState = Record<Axis, AxisEvidence>;

const STORAGE_KEY = "jd-radar-gap-v1";

const STATUS_LABELS: { key: EvidenceStatus; label: string }[] = [
  { key: "none", label: "증거 없음" },
  { key: "wip", label: "진행 중" },
  { key: "proven", label: "증명 가능" },
];

const AXIS_HINTS: Record<Axis, string> = {
  "동시성·트래픽": "예: 부하 테스트 결과, 캐싱 도입 전후 지표",
  "데이터 정합성": "예: 빵킵 재고 조건부 원자 UPDATE ADR, 멱등 결제 승인 설계",
  "DB 모델링": "예: ERD와 설계 근거, 인덱스 튜닝 기록",
  "테스트·CI": "예: 테스트 커버리지, GitHub Actions 파이프라인",
  "운영·관측": "예: 로깅/모니터링 구성, 장애 회고 문서",
  "협업·기록": "예: ADR 모음, 기술 블로그, 코드 리뷰 기록",
};

function emptyState(): GapState {
  return Object.fromEntries(
    AXES.map((a) => [a, { status: "none", links: "", note: "" }]),
  ) as GapState;
}

export default function GapPage() {
  const [state, setState] = useState<GapState>(emptyState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...emptyState(), ...JSON.parse(raw) });
    } catch {
      // 손상된 저장값은 무시하고 빈 상태로 시작
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, loaded]);

  const update = (axis: Axis, patch: Partial<AxisEvidence>) =>
    setState((prev) => ({ ...prev, [axis]: { ...prev[axis], ...patch } }));

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jd-radar-gap.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (file: File) => {
    file.text().then((text) => {
      try {
        setState({ ...emptyState(), ...JSON.parse(text) });
      } catch {
        alert("JSON 파싱에 실패했어요.");
      }
    });
  };

  const provenCount = AXES.filter((a) => state[a].status === "proven").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            내 갭 체크리스트
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            공고가 요구하는 6개 축마다 내 프로젝트 증거를 링크로 채워요.
            브라우저에 저장돼요. ({provenCount}/6 증명 가능)
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <button
            onClick={exportJson}
            className="rounded border border-[var(--border-hairline)] bg-surface px-3 py-1.5 hover:text-foreground text-ink-secondary"
          >
            내보내기
          </button>
          <label className="cursor-pointer rounded border border-[var(--border-hairline)] bg-surface px-3 py-1.5 text-ink-secondary hover:text-foreground">
            가져오기
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importJson(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      <div className="space-y-4">
        {AXES.map((axis) => {
          const ev = state[axis];
          const demand = analysis.axisCounts[axis];
          const demandRatio = demand / analysis.totalJobs;
          return (
            <section key={axis} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <h2 className="font-semibold">{axis}</h2>
                  <span className="text-xs text-ink-muted">
                    공고 {demand}건({(demandRatio * 100).toFixed(0)}%)이 요구
                  </span>
                </div>
                <div className="flex gap-1">
                  {STATUS_LABELS.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => update(axis, { status: s.key })}
                      className={`rounded-full px-3 py-1 text-xs transition-colors ${
                        ev.status === s.key
                          ? s.key === "proven"
                            ? "bg-[var(--good)] text-white"
                            : s.key === "wip"
                              ? "bg-[var(--seq-450)] text-white"
                              : "bg-foreground text-background"
                          : "border border-[var(--border-hairline)] text-ink-muted hover:text-foreground"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <label className="block text-xs text-ink-muted">
                  증거 링크 (줄바꿈으로 여러 개)
                  <textarea
                    value={ev.links}
                    onChange={(e) => update(axis, { links: e.target.value })}
                    placeholder={AXIS_HINTS[axis]}
                    rows={3}
                    className="mt-1 w-full rounded border border-[var(--border-hairline)] bg-background p-2 text-sm text-foreground placeholder:text-ink-muted"
                  />
                </label>
                <label className="block text-xs text-ink-muted">
                  메모 (무엇을 증명하는지 한 줄)
                  <textarea
                    value={ev.note}
                    onChange={(e) => update(axis, { note: e.target.value })}
                    rows={3}
                    className="mt-1 w-full rounded border border-[var(--border-hairline)] bg-background p-2 text-sm text-foreground"
                  />
                </label>
              </div>
              {ev.links.trim() && (
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {ev.links
                    .split(/\n+/)
                    .map((l) => l.trim())
                    .filter((l) => /^https?:\/\//.test(l))
                    .map((l) => (
                      <a
                        key={l}
                        href={l}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-series-1 hover:underline"
                      >
                        {l.replace(/^https?:\/\//, "").slice(0, 50)} ↗
                      </a>
                    ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
