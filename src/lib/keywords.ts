import type { Axis } from "./types";

/**
 * 역량 키워드 정규화 사전.
 *
 * bullet 텍스트에 pattern이 매칭되면 표준 키워드(keyword)로 정규화한다.
 * axis가 있으면 6개 역량 축 집계에 포함되고, null이면 기술 스택 차원으로만 집계된다.
 *
 * 사전 보강 방법: `npm run analyze` 실행 시 출력되는 "미매칭 자격요건 bullet"
 * 목록을 보고 패턴을 추가한다.
 */

export interface KeywordRule {
  keyword: string;
  axis: Axis | null;
  pattern: RegExp;
  /** 기술 스택이 아닌 소프트 요건 (스택 차트에서 제외) */
  soft?: boolean;
}

export const KEYWORD_RULES: KeywordRule[] = [
  // ── 동시성·트래픽 (스케일, 성능) ─────────────────────────────
  { keyword: "대용량 트래픽", axis: "동시성·트래픽", pattern: /대용량|대규모|고가용|트래픽|traffic|초당|tps|qps|스파이크|수백만|수천만|실시간\s*(처리|데이터|트래픽)/i },
  { keyword: "분산 시스템", axis: "동시성·트래픽", pattern: /분산\s*(시스템|환경|아키텍처)|distributed|msa|마이크로\s*서비스|micro\s*service/i },
  { keyword: "캐싱 전략", axis: "동시성·트래픽", pattern: /캐시|캐싱|cach(e|ing)/i },
  { keyword: "비동기·메시징", axis: "동시성·트래픽", pattern: /비동기|이벤트\s*(기반|드리븐)|event[\s-]?driven|메시지\s*큐|메시징|mq\b|스트림\s*처리/i },
  { keyword: "성능 최적화", axis: "동시성·트래픽", pattern: /성능\s*(최적화|개선|튜닝)|응답\s*(속도|시간)|latency|레이턴시|처리량|병목/i },

  // ── 데이터 정합성 ────────────────────────────────────────────
  { keyword: "트랜잭션·정합성", axis: "데이터 정합성", pattern: /트랜잭션|transaction|정합성|일관성|consistency|무결성|integrity/i },
  { keyword: "동시성 제어", axis: "데이터 정합성", pattern: /동시성\s*(제어|이슈|문제)|락|lock(ing)?\b|경쟁\s*상태|race\s*condition|원자적|atomic/i },
  { keyword: "멱등성·재처리", axis: "데이터 정합성", pattern: /멱등|idempoten|중복\s*(요청|처리|결제)|재처리|보상\s*트랜잭션|saga/i },
  { keyword: "금융·결제 도메인", axis: "데이터 정합성", pattern: /결제|정산|송금|지급|원장|ledger|금융|계좌|여신|수신|자금|재무|회계|자산\s*운용|세무|보험|증권/i },

  // ── DB 모델링 ────────────────────────────────────────────────
  { keyword: "RDB 설계·모델링", axis: "DB 모델링", pattern: /(db|데이터\s*모델|스키마|테이블|도메인\s*모델)\s*(설계|모델링)|모델링|정규화|erd|rdbm?s\s*설계|데이터베이스\s*설계/i },
  { keyword: "쿼리·인덱스 최적화", axis: "DB 모델링", pattern: /쿼리\s*(최적화|튜닝|개선)|인덱스|index(ing)?\b|실행\s*계획|slow\s*query|슬로우\s*쿼리/i },
  { keyword: "대규모 데이터 처리", axis: "DB 모델링", pattern: /대용량\s*데이터|대규모\s*데이터|샤딩|shard|파티셔닝|partition|데이터\s*파이프라인|batch|배치/i },

  // ── 테스트·CI ────────────────────────────────────────────────
  { keyword: "테스트 작성", axis: "테스트·CI", pattern: /테스트\s*(코드|작성|자동화|커버리지)?|tdd|단위\s*테스트|통합\s*테스트|unit\s*test|integration\s*test|e2e/i },
  { keyword: "CI/CD·배포 자동화", axis: "테스트·CI", pattern: /ci\/?cd|지속적\s*(통합|배포)|배포\s*(자동화|파이프라인)|jenkins|github\s*actions|argo/i },
  { keyword: "코드 품질·리팩토링", axis: "테스트·CI", pattern: /리팩토링|refactor|코드\s*품질|클린\s*코드|유지\s*보수성?|가독성|설계\s*원칙|solid|견고한?\s*(코드|구조)|안정적인\s*(구조|코드)/i },
  { keyword: "아키텍처 설계", axis: "테스트·CI", pattern: /아키텍처|architecture|구조\s*설계|시스템\s*설계|설계\s*(역량|경험|하고)|트레이드\s*오프|trade[\s-]?off|기술\s*(선택|의사\s*결정)|oop|ddd|객체\s*지향|도메인\s*주도|mission[\s-]?critical/i },

  // ── 운영·관측 ────────────────────────────────────────────────
  { keyword: "모니터링·관측성", axis: "운영·관측", pattern: /모니터링|관측|observab|메트릭|metric|로깅|logging|로그\s*(수집|분석)|tracing|트레이싱|grafana|prometheus|datadog/i },
  { keyword: "장애 대응·안정성", axis: "운영·관측", pattern: /장애|안정성|가용성|availability|온콜|on[\s-]?call|인시던트|incident|slo|sla|트러블\s*슈팅|troubleshoot|원인\s*분석|재발\s*방지|근본\s*원인/i },
  { keyword: "인프라 운영", axis: "운영·관측", pattern: /인프라\s*(구축|운영|관리)|프로비저닝|iac|terraform|무중단\s*배포|운영\s*(경험|환경|효율)|on[\s-]?premise|온프레미스|서비스\s*(운영|를\s*운영)/i },
  { keyword: "자동화·내부도구", axis: "운영·관측", pattern: /자동화|어드민|내부\s*도구|internal\s*(tool|product)|툴을\s*만들|도구를\s*(만들|개발)|효율화|시스템화/i },

  // ── 협업·기록 ────────────────────────────────────────────────
  { keyword: "협업·커뮤니케이션", axis: "협업·기록", pattern: /협업|커뮤니케이션|소통|크로스\s*펑셔널|타\s*직군|이해\s*관계자|동료|함께\s*(일|성장)/i },
  { keyword: "문서화·기록", axis: "협업·기록", pattern: /문서화|문서\s*작성|기록|위키|wiki|기술\s*(블로그|공유|발표)|지식\s*공유|공유하|인사이트/i },
  { keyword: "코드 리뷰", axis: "협업·기록", pattern: /코드\s*리뷰|code\s*review|pr\s*리뷰|peer\s*review/i },
  { keyword: "주도성·문제 해결", axis: "협업·기록", pattern: /주도적|능동적|오너십|ownership|문제|스스로|자기\s*주도|집요|파고들|비즈니스|도메인|현장|사용자|고객|비효율|프로세스\s*개선|더\s*나은\s*(대안|방법|방식)|내\s*서비스|애착|주인\s*의식|주인의식|개선을\s*즐기|함께\s*만들어/i },
  { keyword: "데이터 기반 개선", axis: "협업·기록", pattern: /성과\s*지표|지표를?\s*(보며|기반|개선)|데이터\s*(기반|드리븐)|data[\s-]?driven|고도화|실험|a\/b/i },

  // ── 기술 스택 (축 미배정: 빈도만 집계) ───────────────────────
  { keyword: "Kotlin/Spring", axis: null, pattern: /kotlin|코틀린|spring|스프링|jpa|hibernate|querydsl/i },
  { keyword: "Java", axis: null, pattern: /java(?!script)|자바(?!스크립트)/i },
  { keyword: "Node.js/TypeScript", axis: null, pattern: /node\.?js|노드|typescript|타입스크립트|nest\.?js|express/i },
  { keyword: "Python", axis: null, pattern: /python|파이썬|django|fastapi|flask/i },
  { keyword: "Go", axis: null, pattern: /\bgo(lang)?\b|고랭/i },
  { keyword: "RDB(MySQL/PostgreSQL)", axis: null, pattern: /mysql|postgre|maria|oracle|rdbm?s|관계형\s*(데이터베이스|db)/i },
  { keyword: "Redis", axis: null, pattern: /redis|레디스|memcached/i },
  { keyword: "Kafka/메시지브로커", axis: null, pattern: /kafka|카프카|rabbitmq|sqs|pub\/?sub/i },
  { keyword: "NoSQL(MongoDB 등)", axis: null, pattern: /mongo|nosql|dynamo|cassandra|elasticsearch|엘라스틱/i },
  { keyword: "AWS/클라우드", axis: null, pattern: /aws|아마존\s*웹|클라우드|cloud|gcp|azure|ec2|s3\b|lambda/i },
  { keyword: "Kubernetes/Docker", axis: null, pattern: /kubernetes|k8s|쿠버네티스|docker|도커|컨테이너|container/i },
  { keyword: "gRPC/API 설계", axis: null, pattern: /grpc|rest(ful)?\s*api|api\s*(설계|디자인|개발)|graphql|openapi|swagger/i },
  { keyword: "보안·규제", axis: null, pattern: /보안|security|규제|컴플라이언스|compliance|개인\s*정보|인증\/?인가|oauth|vault|okta/i },
  { keyword: "네트워크·저수준", axis: null, pattern: /네트워크|network|패킷|tcp|udp|dns|프로토콜|protocol|리눅스|linux|커널|kernel/i },
  { keyword: "AI/ML 활용", axis: null, pattern: /\bai\b|\bml\b|머신\s*러닝|machine\s*learning|llm|딥\s*러닝|모델\s*(학습|서빙)|생성형/i },
  { keyword: "Frontend(React 등)", axis: null, pattern: /react|리액트|프론트\s*엔드|front[\s-]?end|vue|svelte/i },
  { keyword: "성장·학습 태도", axis: null, soft: true, pattern: /성장|학습|새로운\s*(기술|것|도전)|기술적?\s*도전|열정|두려움|호기심|배우|경험을\s*쌓/i },
  { keyword: "개발 경력 요건", axis: null, soft: true, pattern: /경력|\d+\s*년\s*이상|신입|주니어|시니어/i },
];

/** 한 bullet에서 매칭되는 표준 키워드 목록 */
export function matchKeywords(text: string): KeywordRule[] {
  return KEYWORD_RULES.filter((rule) => rule.pattern.test(text));
}
