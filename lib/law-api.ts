import { laws, revisions, type Revision } from "@/data/laws";

const API_BASE_URL = "https://www.law.go.kr/DRF/lawSearch.do";
const RECENT_DAYS_TO_CHECK = 7;
const MAX_RESULTS = 8;
const FETCH_TIMEOUT_MS = 4000;

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

type RawRevisionItem = {
  "법령명한글"?: string;
  "법령상세링크"?: string;
  "법령ID"?: string | number;
  "공포일자"?: string | number;
  "시행일자"?: string | number;
  "제개정구분명"?: string;
};

type RevisionResult = {
  items: Revision[];
  source: "api" | "fallback";
  message?: string;
};

class LawApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LawApiError";
  }
}

function toKstToday() {
  const now = new Date();
  const kstText = now.toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
  return new Date(`${kstText}T00:00:00+09:00`);
}

function formatApiDate(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function formatDisplayDate(value?: string | number) {
  const digits = String(value ?? "").replace(/\D/g, "");

  if (digits.length !== 8) {
    return "날짜 확인 필요";
  }

  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

function findMatchingLaw(title?: string) {
  if (!title) {
    return null;
  }

  return laws.find((law) => title.includes(law.title));
}

function collectRawItems(value: JsonValue): RawRevisionItem[] {
  if (Array.isArray(value)) {
    return value.flatMap(collectRawItems);
  }

  if (!value || typeof value !== "object") {
    return [];
  }

  const item = value as Record<string, JsonValue>;
  const isRevisionItem =
    "법령명한글" in item ||
    "법령상세링크" in item ||
    "제개정구분명" in item ||
    "시행일자" in item;

  const nestedItems = Object.values(item).flatMap((entry) => collectRawItems(entry));

  if (!isRevisionItem) {
    return nestedItems;
  }

  return [item as RawRevisionItem, ...nestedItems];
}

async function fetchRevisionItemsByDate(date: Date, oc: string) {
  const url = new URL(API_BASE_URL);
  url.searchParams.set("target", "lsHstInf");
  url.searchParams.set("OC", oc);
  url.searchParams.set("type", "JSON");
  url.searchParams.set("regDt", formatApiDate(date));
  url.searchParams.set("display", "100");
  url.searchParams.set("page", "1");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  const response = await fetch(url.toString(), {
    next: { revalidate: 3600 },
    signal: controller.signal,
  }).finally(() => clearTimeout(timeoutId));

  if (!response.ok) {
    throw new LawApiError(`법제처 API 요청 실패: HTTP ${response.status}`);
  }

  const bodyText = await response.text();
  const trimmedBody = bodyText.trim();

  if (!trimmedBody) {
    return [];
  }

  if (trimmedBody.startsWith("<")) {
    throw new LawApiError(
      `법제처 API가 JSON 대신 XML/HTML을 반환했습니다. OC 값 또는 신청 범위를 다시 확인해주세요. 응답 일부: ${trimmedBody.slice(0, 120)}`
    );
  }

  let data: JsonValue;

  try {
    data = JSON.parse(trimmedBody) as JsonValue;
  } catch {
    throw new LawApiError(
      `법제처 API JSON 해석 실패. 응답 일부: ${trimmedBody.slice(0, 120)}`
    );
  }

  return collectRawItems(data);
}

export async function getRecentRevisions(): Promise<RevisionResult> {
  const oc = process.env.LAW_API_OC ?? process.env.LAW_API_KEY;

  if (!oc) {
    return {
      items: revisions,
      source: "fallback",
      message: "LAW_API_OC 값을 넣으면 실제 최근 개정사항으로 자동 전환됩니다.",
    };
  }

  const today = toKstToday();
  const results: Revision[] = [];
  const seen = new Set<string>();

  try {
    for (let offset = 0; offset < RECENT_DAYS_TO_CHECK; offset += 1) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() - offset - 1);

      const rawItems = await fetchRevisionItemsByDate(targetDate, oc);

      for (const item of rawItems) {
        const matchedLaw = findMatchingLaw(item["법령명한글"]);

        if (!matchedLaw) {
          continue;
        }

        const announcementDate = formatDisplayDate(item["공포일자"]);
        const enforcementDate = formatDisplayDate(item["시행일자"]);
        const uniqueKey = `${matchedLaw.slug}-${announcementDate}-${enforcementDate}-${item["제개정구분명"] ?? ""}`;

        if (seen.has(uniqueKey)) {
          continue;
        }

        seen.add(uniqueKey);

        const isScheduled =
          enforcementDate !== "날짜 확인 필요" && enforcementDate > formatDisplayDate(formatApiDate(today));

        results.push({
          id: results.length + 1,
          lawSlug: matchedLaw.slug,
          lawShortTitle: matchedLaw.shortTitle,
          date: enforcementDate !== "날짜 확인 필요" ? enforcementDate : announcementDate,
          summary: `${item["제개정구분명"] ?? "개정"} · 공포 ${announcementDate} · 시행 ${enforcementDate}`,
          status: isScheduled ? "시행 예정" : "개정",
          officialUrl: typeof item["법령상세링크"] === "string" ? item["법령상세링크"] : matchedLaw.historyUrl,
        });

        if (results.length >= MAX_RESULTS) {
          return { items: results, source: "api" };
        }
      }
    }

    if (results.length === 0) {
      return {
        items: revisions,
        source: "fallback",
        message: "최근 조회 기간에 표시할 개정사항이 없어 샘플 데이터를 보여주고 있습니다.",
      };
    }

    return { items: results, source: "api" };
  } catch (error) {
    const message =
      error instanceof LawApiError
        ? error.message
        : error instanceof Error && error.name === "AbortError"
          ? "법제처 API 응답이 늦어 샘플 데이터를 대신 보여주고 있습니다."
        : error instanceof Error
          ? `법제처 API 호출 실패: ${error.message}`
          : "법제처 API 호출에 실패해 샘플 데이터를 대신 보여주고 있습니다.";

    return {
      items: revisions,
      source: "fallback",
      message,
    };
  }
}
