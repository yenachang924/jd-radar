export type Company = "toss" | "daangn" | "manual";

export type SectionKey = "responsibilities" | "qualifications" | "preferred";

/** 6개 역량 축 */
export const AXES = [
  "동시성·트래픽",
  "데이터 정합성",
  "DB 모델링",
  "테스트·CI",
  "운영·관측",
  "협업·기록",
] as const;

export type Axis = (typeof AXES)[number];

export interface Job {
  /** `${company}-${sourceId}` */
  id: string;
  company: Company;
  companyLabel: string;
  /** 원본 시스템의 공고 ID (수동 입력은 임의 문자열) */
  sourceId: string;
  title: string;
  /** 채용 시스템상의 직군/카테고리 (예: Backend, Tech) */
  category: string;
  url: string;
  /** ISO date (YYYY-MM-DD) */
  collectedAt: string;
  sections: {
    responsibilities: string[];
    qualifications: string[];
    preferred: string[];
  };
  /** 섹션 파싱에 실패해 사전 보완이 필요한 공고 */
  unparsed: boolean;
}

export interface JobsFile {
  generatedAt: string;
  jobs: Job[];
}

/** 정규화된 키워드 1건 (분석 결과) */
export interface KeywordHit {
  /** 표준 키워드 이름 (예: "Kotlin/Spring", "대용량 트래픽") */
  keyword: string;
  /** 매핑된 역량 축. 스택 키워드는 null */
  axis: Axis | null;
  /** 어떤 섹션에서 나왔는지 */
  sections: SectionKey[];
}

export interface JobAnalysis {
  jobId: string;
  keywords: KeywordHit[];
  axes: Axis[];
}

export interface AnalysisFile {
  generatedAt: string;
  totalJobs: number;
  /** 자격요건 bullet 중 키워드 1개 이상 매칭된 비율 (0~1) */
  coverage: number;
  unparsedRatio: number;
  /** 축별 등장 공고 수 (전체) */
  axisCounts: Record<Axis, number>;
  /** 회사별 × 축별 등장 공고 수 */
  companyAxisMatrix: Record<string, Record<Axis, number>>;
  /** 회사별 공고 수 */
  companyJobCounts: Record<string, number>;
  /** 정규화 키워드 빈도 (등장 공고 수, 내림차순) */
  keywordCounts: { keyword: string; axis: Axis | null; count: number }[];
  perJob: JobAnalysis[];
}
