window.LABELS = {
  name: "이름",
  title: "제목",
  generalDescription: "설명",
  history: "연혁",
  scopeAndContent: "내용",
  hasCreator: "생산자",
  hasOrHadSubject: "관련 주제/프로그램",
  hasOrHadInstantiation: "첨부 파일",
  resultsOrResultedFrom: "관련 업무",
  hasCreationDate: "생산일자",
  hasDocumentaryFormType: "기록물 유형",
  hasCarrierType: "매체 유형",
  hasOrHadLanguage: "언어",
  instantiationExtent: "분량",
  isOrWasPartOf: "소속",
  isOrWasPerformedBy: "주최기관",
  isOrWasSubdivisionOf: "상위 부서",
  isOrWasMemberOf: "소속 그룹",
  isPlaceAssociatedWith: "관련 장소",
  hasOrHadCorporateBodyType: "기관 유형",
  expressedDate: "일자",
  identifier: "코드",
  isRelatedTo: "관련 링크"
};

window.TYPE_LABELS = {
  Person: "인물",
  Group: "그룹",
  CorporateBody: "단체",
  Activity: "활동",
  Record: "기록물",
  Instantiation: "첨부파일",
  Place: "공간",
  Date: "날짜",
  Language: "언어",
  CarrierType: "매체 유형",
  DocumentaryFormType: "기록물 유형",
  CorporateBodyType: "기관 유형"
};

// The 5 top-level "핵심 개체" tabs shown across home/category/search pages.
window.CATEGORY_DEFS = [
  { key: "person",   label: "인물·단체",     types: ["Person", "Group", "CorporateBody"], color: "blue",    icon: "👤" },
  { key: "activity", label: "축제·프로그램", types: ["Activity"],                          color: "orange",  icon: "🎉" },
  { key: "record",   label: "기록물",        types: ["Record"],                            color: "aqua",    icon: "📄" },
  { key: "place",    label: "공간",          types: ["Place"],                             color: "yellow",  icon: "📍" },
  { key: "concept",  label: "기록물 유형",    types: ["DocumentaryFormType"], color: "magenta", icon: "🏷️" }
];
