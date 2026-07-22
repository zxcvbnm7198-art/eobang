// Citizen-facing content-type buckets for the 기록물 tab — a curated grouping
// of the 46 work-activities/programs, distinct from the archival 생애주기
// (기획/운영/평가/활용) lifecycle facet which stays available per-record/activity.
(function () {
  window.RECORD_BUCKETS = [
    { key: "promo", label: "홍보 자료" },
    { key: "program", label: "공연·행사 프로그램" },
    { key: "participation", label: "참가자·공모전 관리" },
    { key: "operations", label: "운영·안내" },
    { key: "feedback", label: "시민 후기·성과" }
  ];

  // Explicit mapping for the 20 업무활동 (work-activities). The 26 프로그램
  // (programs) all fall into "program" via the classifyActivity fallback below.
  const ACTIVITY_BUCKET_MAP = {
    "사전_홍보_콘텐츠": "promo",
    "축제_홍보물_제작": "promo",
    "홍보용_2차_저작물": "promo",
    "언론_보도_수집": "promo",

    "공모전_참가_관리": "participation",
    "공모전_참가_작품": "participation",
    "축제_참가자_관리": "participation",
    "프로그램_참가_관리": "participation",

    "축제_교통통제_안내": "operations",
    "축제_변경사항_안내": "operations",
    "프로그램_운영_안내": "operations",
    "축제_협조_공고": "operations",
    "축제_포토존_운영": "operations",
    "현장_기록_사진": "operations",
    "모범업소_명단_관리": "operations",
    "숙박지_명단_관리": "operations",

    "관람객_후기_수집": "feedback",
    "성과_보고용_자료_제작": "feedback",
    "공모전_결과_관리": "feedback",
    "프로그램_결과_관리": "feedback"
  };

  function getActivityBucket(activityEnt) {
    if (!activityEnt) return null;
    if (ACTIVITY_BUCKET_MAP[activityEnt.id]) return ACTIVITY_BUCKET_MAP[activityEnt.id];
    if (window.DataAccess.classifyActivity(activityEnt) === "program") return "program";
    return null;
  }

  // A Record's bucket follows whichever related Activity it has: the
  // work-activity that produced it (resultsOrResultedFrom) takes priority,
  // falling back to the program it's about (hasOrHadSubject).
  function getRecordBucket(rec) {
    const DA = window.DataAccess;
    const fromRef = DA.firstProp(rec, "resultsOrResultedFrom");
    const from = fromRef ? DA.resolveRef(fromRef) : null;
    if (from && !from.external) {
      const b = getActivityBucket(from.entity);
      if (b) return b;
    }
    const subjRef = DA.firstProp(rec, "hasOrHadSubject");
    const subj = subjRef ? DA.resolveRef(subjRef) : null;
    if (subj && !subj.external) {
      const b = getActivityBucket(subj.entity);
      if (b) return b;
    }
    return "other";
  }

  window.RecordTaxonomy = { getActivityBucket, getRecordBucket };
})();
