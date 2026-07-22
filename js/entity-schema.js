// Decides WHAT to show on an entity's detail page (per-type field mapping),
// in Korean labels appropriate to each rico: type. See render-detail.js for HOW it's drawn.
(function () {
  const DA = window.DataAccess;

  function section(label, kind, value) {
    return { label, kind, value };
  }

  function refListFromEntities(list) {
    return list.map(e => ({ external: false, id: e.id, name: DA.getName(e), entity: e }));
  }

  function buildCorporateBody(ent) {
    const sections = [];
    const desc = DA.firstProp(ent, "generalDescription");
    if (desc) sections.push(section("설명", "longtext", DA.literalText(desc)));
    const cbType = DA.firstProp(ent, "hasOrHadCorporateBodyType");
    if (cbType) sections.push(section("기관 유형", "ref-link", DA.resolveRef(cbType)));
    const parent = DA.firstProp(ent, "isOrWasSubdivisionOf");
    if (parent) sections.push(section("상위 부서", "ref-link", DA.resolveRef(parent)));
    const children = DA.getReferrers(ent.id, "isOrWasSubdivisionOf");
    if (children.length) sections.push(section(`산하 부서 (${children.length})`, "ref-list", refListFromEntities(children)));
    const records = DA.getReferrers(ent.id, "hasCreator").filter(r => r.types.indexOf("Record") !== -1);
    if (records.length) sections.push(section(`생산 기록물 (${records.length}건)`, "record-list", records));
    return sections;
  }

  function buildGroup(ent) {
    const sections = [];
    const desc = DA.firstProp(ent, "generalDescription");
    if (desc) sections.push(section("설명", "longtext", DA.literalText(desc)));
    const members = DA.getReferrers(ent.id, "isOrWasMemberOf").filter(m => m.types.indexOf("Person") !== -1);
    if (members.length) sections.push(section(`소속 인물 (${members.length}명)`, "ref-list", refListFromEntities(members)));
    return sections;
  }

  function buildPerson(ent) {
    const sections = [];
    const group = DA.firstProp(ent, "isOrWasMemberOf");
    if (group) sections.push(section("소속 그룹", "ref-link", DA.resolveRef(group)));
    const records = DA.getReferrers(ent.id, "hasCreator").filter(r => r.types.indexOf("Record") !== -1);
    if (records.length) sections.push(section(`제공한 기록물 (${records.length}건)`, "record-list", records));
    return sections;
  }

  function buildFestivalRoot(ent) {
    const sections = [];
    const desc = DA.firstProp(ent, "generalDescription");
    if (desc) sections.push(section("설명", "longtext", DA.literalText(desc)));
    const hist = DA.firstProp(ent, "history");
    if (hist) sections.push(section("연혁", "longtext", DA.literalText(hist)));
    const org = DA.firstProp(ent, "isOrWasPerformedBy");
    if (org) sections.push(section("주최기관", "ref-link", DA.resolveRef(org)));
    const editions = DA.listByType("Activity").filter(a => DA.classifyActivity(a) === "edition");
    editions.sort((a, b) => DA.getName(a).localeCompare(DA.getName(b), "ko"));
    if (editions.length) sections.push(section(`회차 목록 (${editions.length}회)`, "ref-list", refListFromEntities(editions)));
    return sections;
  }

  function buildEdition(ent) {
    const sections = [];
    const related = DA.getReferrers(ent.id, "isOrWasPartOf").filter(a => a.types.indexOf("Activity") !== -1);
    if (related.length) sections.push(section(`이 회차의 프로그램·업무 (${related.length}개)`, "ref-list", refListFromEntities(related)));
    const records = DA.getRecordsForEdition(ent.id);
    if (records.length) sections.push(section(`관련 기록물 (${records.length}건)`, "record-list", records));
    return sections;
  }

  function buildProgram(ent) {
    const sections = [];
    const stage = DA.findLifecycleStage(ent);
    if (stage) sections.push(section("생애주기 단계", "badge-ref", stage));
    const editions = DA.getProp(ent, "isOrWasPartOf").map(DA.resolveRef)
      .filter(r => r && !r.external && r.entity && DA.classifyActivity(r.entity) === "edition");
    if (editions.length) sections.push(section("관련 회차", "ref-list", editions));
    const places = DA.getProp(ent, "isPlaceAssociatedWith").map(DA.resolveRef).filter(Boolean);
    if (places.length) sections.push(section("관련 장소", "ref-list", places));
    const records = DA.getReferrers(ent.id, "hasOrHadSubject").filter(r => r.types.indexOf("Record") !== -1);
    if (records.length) sections.push(section(`관련 기록물 (${records.length}건)`, "record-list", records));
    return sections;
  }

  function buildWorkActivity(ent) {
    const sections = [];
    const stage = DA.findLifecycleStage(ent);
    if (stage) sections.push(section("생애주기 단계", "badge-ref", stage));
    const editions = DA.getProp(ent, "isOrWasPartOf").map(DA.resolveRef)
      .filter(r => r && !r.external && r.entity && DA.classifyActivity(r.entity) === "edition");
    if (editions.length) sections.push(section("관련 회차", "ref-list", editions));
    const places = DA.getProp(ent, "isPlaceAssociatedWith").map(DA.resolveRef).filter(Boolean);
    if (places.length) sections.push(section("관련 장소", "ref-list", places));
    const records = DA.getReferrers(ent.id, "resultsOrResultedFrom").filter(r => r.types.indexOf("Record") !== -1);
    if (records.length) sections.push(section(`관련 기록물 (${records.length}건)`, "record-list", records));
    return sections;
  }

  function buildRecord(ent) {
    const sections = [];
    const content = DA.firstProp(ent, "scopeAndContent");
    if (content) sections.push(section("내용", "longtext", DA.literalText(content)));
    const creator = DA.firstProp(ent, "hasCreator");
    if (creator) sections.push(section("생산자", "ref-link", DA.resolveRef(creator)));
    const dateRef = DA.firstProp(ent, "hasCreationDate");
    if (dateRef) sections.push(section("생산일자", "text", DA.formatDate(dateRef)));
    const formType = DA.firstProp(ent, "hasDocumentaryFormType");
    if (formType) sections.push(section("기록물 유형", "badge-ref", DA.resolveRef(formType)));

    const subjectRef = DA.firstProp(ent, "hasOrHadSubject");
    const subjectResolved = subjectRef ? DA.resolveRef(subjectRef) : null;
    const fromRef = DA.firstProp(ent, "resultsOrResultedFrom");
    const fromResolved = fromRef ? DA.resolveRef(fromRef) : null;

    // 2-hop: this record's related work-activity/program may itself carry a
    // 생애주기 단계(기획/운영/평가/활용) tag — surface it as a linked badge too.
    const relatedActivity = (fromResolved && !fromResolved.external) ? fromResolved.entity
      : (subjectResolved && !subjectResolved.external) ? subjectResolved.entity : null;
    const stage = relatedActivity ? DA.findLifecycleStage(relatedActivity) : null;
    if (stage) sections.push(section("관리 단계", "badge-ref", stage));

    if (subjectResolved) sections.push(section("관련 주제/프로그램", "ref-link", subjectResolved));
    if (fromResolved) sections.push(section("관련 업무", "ref-link", fromResolved));
    const related = DA.firstProp(ent, "isRelatedTo");
    if (related) sections.push(section("관련 링크", "ext-link", DA.resolveRef(related)));
    const insts = DA.getProp(ent, "hasOrHadInstantiation").map(o => DA.getEntity(o.value)).filter(Boolean);
    if (insts.length) sections.push(section(`첨부 파일 (${insts.length}건)`, "file-info", insts));
    return sections;
  }

  function buildPlace(ent) {
    const sections = [];
    const related = DA.getReferrers(ent.id, "isPlaceAssociatedWith").filter(a => a.types.indexOf("Activity") !== -1);
    if (related.length) sections.push(section(`관련 프로그램·활동 (${related.length}개)`, "ref-list", refListFromEntities(related)));
    if (related.length) {
      const activityIds = new Set(related.map(r => r.id));
      const records = DA.listByType("Record").filter(rec => {
        const subj = DA.getProp(rec, "hasOrHadSubject").map(o => o.value);
        const from = DA.getProp(rec, "resultsOrResultedFrom").map(o => o.value);
        return subj.some(s => activityIds.has(s)) || from.some(f => activityIds.has(f));
      });
      if (records.length) sections.push(section(`관련 기록물 (${records.length}건)`, "record-list", records));
    }
    return sections;
  }

  // The 4 생애주기 단계 (기획/운영/평가/활용) entities: not independently listed
  // in any tab, but reachable via the "관리 단계" LOD-style link on Records and
  // work-activities/programs, so they need their own detail page.
  function buildLifecycleStage(ent) {
    const sections = [];
    const activities = DA.getReferrers(ent.id, "isOrWasPartOf").filter(a => (a.types || []).indexOf("Activity") !== -1);
    if (activities.length) sections.push(section(`관련 업무·프로그램 (${activities.length}개)`, "ref-list", refListFromEntities(activities)));
    if (activities.length) {
      const activityIds = new Set(activities.map(a => a.id));
      const records = DA.listByType("Record").filter(rec => {
        const subj = DA.getProp(rec, "hasOrHadSubject").map(o => o.value);
        const from = DA.getProp(rec, "resultsOrResultedFrom").map(o => o.value);
        return subj.some(s => activityIds.has(s)) || from.some(f => activityIds.has(f));
      });
      if (records.length) sections.push(section(`관련 기록물 (${records.length}건)`, "record-list", records));
    }
    return sections;
  }

  function buildConcept(ent) {
    const sections = [];
    const idf = DA.firstProp(ent, "identifier");
    if (idf) sections.push(section("코드", "text", DA.literalText(idf)));
    const refs = DA.getReverseIndex()[ent.id] || [];
    const usages = refs.map(r => DA.getEntity(r.fromId)).filter(Boolean);
    if (usages.length) sections.push(section(`사용 사례 (${usages.length}건)`, "ref-list", refListFromEntities(usages)));
    return sections;
  }

  function getDetailSections(ent) {
    const t = ent.types || [];
    if (t.indexOf("CorporateBody") !== -1) return buildCorporateBody(ent);
    if (t.indexOf("Group") !== -1) return buildGroup(ent);
    if (t.indexOf("Person") !== -1) return buildPerson(ent);
    if (t.indexOf("Activity") !== -1) {
      const kind = DA.classifyActivity(ent);
      if (kind === "festival-root") return buildFestivalRoot(ent);
      if (kind === "edition") return buildEdition(ent);
      if (kind === "program") return buildProgram(ent);
      if (kind === "work-activity") return buildWorkActivity(ent);
      if (kind === "lifecycle-stage") return buildLifecycleStage(ent);
      return [];
    }
    if (t.indexOf("Record") !== -1) return buildRecord(ent);
    if (t.indexOf("Place") !== -1) return buildPlace(ent);
    return buildConcept(ent);
  }

  function getEntitySubtypeLabel(ent) {
    const t = ent.types || [];
    if (t.indexOf("Person") !== -1) return "인물";
    if (t.indexOf("Group") !== -1) return "그룹";
    if (t.indexOf("CorporateBody") !== -1) return "단체";
    if (t.indexOf("Place") !== -1) return "공간";
    if (t.indexOf("Record") !== -1) return "기록물";
    if (t.indexOf("Language") !== -1) return "언어";
    if (t.indexOf("CarrierType") !== -1) return "매체 유형";
    if (t.indexOf("DocumentaryFormType") !== -1) return "기록물 유형";
    if (t.indexOf("CorporateBodyType") !== -1) return "기관 유형";
    if (t.indexOf("Activity") !== -1) {
      const kind = DA.classifyActivity(ent);
      return { "festival-root": "축제", edition: "회차", program: "프로그램", "work-activity": "업무활동", "lifecycle-stage": "생애주기 단계" }[kind] || "활동";
    }
    return "";
  }

  window.EntitySchema = { getDetailSections, getEntitySubtypeLabel };
})();
