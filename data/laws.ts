export type Law = {
  slug: string;
  title: string;
  shortTitle: string;
  latestDate: string;
  description: string;
  officialUrl: string;
  historyUrl: string;
};

export type Revision = {
  id: number;
  lawSlug: string;
  lawShortTitle: string;
  date: string;
  summary: string;
  status: "개정" | "시행 예정";
  officialUrl?: string;
};

export const laws: Law[] = [
  {
    slug: "capital-markets-act",
    title: "자본시장과 금융투자업에 관한 법률",
    shortTitle: "자본시장법",
    latestDate: "최근 시행일 확인 예정",
    description:
      "자본시장과 금융투자업 전반의 기본 법률입니다. 투자중개업, 투자자 보호, 공시, 불공정거래 규제를 포함합니다.",
    officialUrl: "https://www.law.go.kr/LSW/lsInfoP.do?lsId=010513&urlMode=lsInfoP",
    historyUrl: "https://www.law.go.kr/LSW/lsRvsDocListP.do?chrClsCd=010102&lsId=010513",
  },
  {
    slug: "capital-markets-act-decree",
    title: "자본시장과 금융투자업에 관한 법률 시행령",
    shortTitle: "자본시장법 시행령",
    latestDate: "최근 시행일 확인 예정",
    description:
      "법률에서 위임한 세부 사항을 규정합니다. 인가, 등록, 영업행위, 공시, 제재 기준 등이 포함됩니다.",
    officialUrl: "https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&lsId=010817",
    historyUrl: "https://www.law.go.kr/LSW/lsRvsDocListP.do?chrClsCd=010202&lsId=010817",
  },
  {
    slug: "capital-markets-act-rule",
    title: "자본시장과 금융투자업에 관한 법률 시행규칙",
    shortTitle: "자본시장법 시행규칙",
    latestDate: "최근 시행일 확인 예정",
    description:
      "신청서식, 제출 방식, 세부 행정절차 등 실무적인 내용을 담고 있습니다.",
    officialUrl: "https://www.law.go.kr/LSW/lsInfoP.do?eventGubun=060125&lsiSeq=271489",
    historyUrl: "https://www.law.go.kr/LSW/lsRvsDocListP.do?chrClsCd=010203&lsId=012311",
  },
];

export const revisions: Revision[] = [
  {
    id: 1,
    lawSlug: "capital-markets-act",
    lawShortTitle: "자본시장법",
    date: "2026-04-10",
    summary: "불공정거래 관련 조문 정비 및 일부 용어가 수정되었습니다.",
    status: "개정",
    officialUrl: "https://www.law.go.kr/LSW/lsRvsDocListP.do?chrClsCd=010102&lsId=010513",
  },
  {
    id: 2,
    lawSlug: "capital-markets-act-decree",
    lawShortTitle: "시행령",
    date: "2026-04-03",
    summary: "공시 관련 세부 기준과 보고 절차가 보완되었습니다.",
    status: "개정",
    officialUrl: "https://www.law.go.kr/LSW/lsRvsDocListP.do?chrClsCd=010202&lsId=010817",
  },
  {
    id: 3,
    lawSlug: "capital-markets-act-rule",
    lawShortTitle: "시행규칙",
    date: "2026-05-01",
    summary: "일부 서식과 제출 절차가 변경될 예정입니다.",
    status: "시행 예정",
    officialUrl: "https://www.law.go.kr/LSW/lsRvsDocListP.do?chrClsCd=010203&lsId=012311",
  },
];
