import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "JD Radar — 개발자 인재상 대시보드",
  description:
    "토스·당근 백엔드 채용공고를 역량 축으로 분석하는 JD 역설계 도구",
};

const NAV = [
  { href: "/", label: "대시보드" },
  { href: "/matrix", label: "회사 × 역량" },
  { href: "/jobs", label: "공고 목록" },
  { href: "/gap", label: "갭 체크리스트" },
  { href: "/add", label: "수동 추가" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-[var(--border-hairline)] bg-[var(--surface)]">
          <div className="mx-auto max-w-5xl px-4 py-3 flex items-center gap-6 flex-wrap">
            <Link href="/" className="font-semibold text-lg tracking-tight">
              JD Radar
            </Link>
            <nav className="flex gap-4 text-sm text-ink-secondary">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl px-4 py-8 flex-1">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-5xl px-4 py-6 text-xs text-ink-muted">
          개인 학습용 도구 — 공고 요건은 요약·키워드로만 표시하며 전문은 각 원문
          링크에서 확인하세요.
        </footer>
      </body>
    </html>
  );
}
