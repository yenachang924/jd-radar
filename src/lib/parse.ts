import * as cheerio from "cheerio";
import type { SectionKey } from "./types";

/**
 * Greenhouse 계열 JD content HTML → 섹션별 bullet 배열.
 *
 * 토스/당근 모두 Greenhouse 포맷이라 구조가 같다:
 * 헤딩(주로 <p><b>, <h3>, <strong>) 뒤에 <ul><li> 목록이 이어진다.
 * 헤딩 텍스트를 키워드로 분류한 뒤, 다음 헤딩 전까지의 <li>를 해당 섹션에 담는다.
 */

/** 요건이 아닌 안내 섹션(이력서 가이드, 전형 절차, 처우 등) — 이후 bullet은 버린다 */
const IGNORE_PATTERN =
  /이력서|지원\s*방법|지원\s*시|채용\s*절차|전형|합류\s*여정|근무\s*(조건|형태|지역)|혜택|복지|유의\s*사항|참고\s*사항|처우|연봉|보상|안내|faq|주의|꼭\s*확인|병역|산업기능요원|전문연구요원/i;

const SECTION_PATTERNS: { key: SectionKey; pattern: RegExp }[] = [
  {
    key: "preferred",
    // "우대", "이런 분이면 더", "더 좋아요", "Plus", "Preferred", "Nice to have"
    pattern: /우대|더\s*좋아요|이런\s*경험|plus|preferred|nice\s*to\s*have|좋습니다/i,
  },
  {
    key: "qualifications",
    // "자격 요건", "지원 자격", "이런 분을 찾", "이런 분과 함께", "필수", "Requirements", "Qualifications"
    pattern:
      /자격|지원\s*요건|이런\s*분|필수|요구|requirement|qualification|찾고\s*있어요|모집\s*대상/i,
  },
  {
    key: "responsibilities",
    // "주요 업무", "합류하게 될", "이런 일을 해요", "담당 업무", "하는 일", "Role", "Responsibilities"
    pattern:
      /업무|합류|이런\s*일|하는\s*일|role|responsibilit|무엇을\s*하|팀을?\s*소개|what\s*you/i,
  },
];

function classifyHeading(text: string): SectionKey | "ignore" | null {
  const t = text.trim();
  if (!t || t.length > 80) return null;
  if (IGNORE_PATTERN.test(t)) return "ignore";
  for (const { key, pattern } of SECTION_PATTERNS) {
    if (pattern.test(t)) return key;
  }
  return null;
}

export interface ParsedSections {
  responsibilities: string[];
  qualifications: string[];
  preferred: string[];
  unparsed: boolean;
}

/** HTML entity가 이중 인코딩된 Greenhouse content를 실제 HTML로 복원 */
export function unescapeContent(content: string): string {
  return content
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

export function parseSections(rawContent: string): ParsedSections {
  const html = rawContent.includes("<") ? rawContent : unescapeContent(rawContent);
  const $ = cheerio.load(html);

  const result: ParsedSections = {
    responsibilities: [],
    qualifications: [],
    preferred: [],
    unparsed: false,
  };

  let current: SectionKey | null = null;

  // body 하위를 문서 순서대로 순회하며 헤딩 → 목록을 짝짓는다
  $("body")
    .find("p, h1, h2, h3, h4, strong, b, li, div")
    .each((_, el) => {
      const tag = el.tagName?.toLowerCase();
      if (tag === "li") {
        // 중첩 li 중복 방지: 자식에 또 li가 있으면 잎만 수집
        if ($(el).find("li").length > 0) return;
        const text = $(el).text().replace(/\s+/g, " ").trim();
        if (current && text.length > 2) {
          result[current].push(text);
        }
        return;
      }
      // li 내부의 strong/b는 헤딩이 아님
      if ($(el).parents("li").length > 0) return;
      const text = $(el).clone().children("ul,ol").remove().end().text();
      const section = classifyHeading(text);
      if (section === "ignore") current = null;
      else if (section) current = section;
    });

  // 중복 제거
  for (const key of ["responsibilities", "qualifications", "preferred"] as const) {
    result[key] = [...new Set(result[key])];
  }

  result.unparsed =
    result.qualifications.length === 0 && result.responsibilities.length === 0;
  return result;
}

/**
 * 평문/마크다운 텍스트에서 섹션 추출 (헤딩 줄 + '-'/'•' bullet 줄).
 * 수동 붙여넣기 폼과, JD가 메타데이터에 마크다운으로 들어있는 토스 공고에 사용.
 */
export function parsePlainText(text: string): ParsedSections {
  const result: ParsedSections = {
    responsibilities: [],
    qualifications: [],
    preferred: [],
    unparsed: false,
  };
  let current: SectionKey | null = null;
  for (const rawLine of text.split(/\r?\n/)) {
    // 마크다운 헤딩 마커·볼드 마커 제거
    const line = rawLine.trim().replace(/^#+\s*/, "").replace(/\*\*/g, "");
    if (!line) continue;
    const bullet = line.match(/^[-•·*]\s*(.+)$/);
    if (bullet) {
      if (current) result[current].push(bullet[1].trim());
      continue;
    }
    const section = classifyHeading(line);
    if (section === "ignore") {
      current = null;
      continue;
    }
    if (section) {
      current = section;
      continue;
    }
    // 헤딩도 bullet도 아닌 줄: 현재 섹션이 있으면 bullet로 취급
    if (current && line.length > 5) result[current].push(line);
  }
  result.unparsed =
    result.qualifications.length === 0 && result.responsibilities.length === 0;
  return result;
}
