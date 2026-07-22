// Renders a numbered list for one of the 5 core-entity tabs. Reused, filtered
// by id set, for the search page's per-category "더보기" expanded view.
(function () {
  const DA = window.DataAccess;
  const ES = window.EntitySchema;
  const RC = window.RenderCommon;

  function getCategoryEntities(catKey) {
    const def = (window.CATEGORY_DEFS || []).find(c => c.key === catKey);
    if (!def) return [];
    let list = [];
    for (const t of def.types) list = list.concat(DA.listByType(t));
    return list.filter(DA.isBrowsableInCategory);
  }

  function byKoreanName(a, b) {
    return DA.getName(a).localeCompare(DA.getName(b), "ko");
  }

  function rowHtml(ent, idx) {
    const subtype = ES.getEntitySubtypeLabel(ent);
    const cat = DA.getEntityCategory(ent);
    return `<a class="list-row" href="#/entity/${encodeURIComponent(ent.id)}">
      <span class="list-idx">${idx}</span>
      ${RC.badge(subtype, RC.categoryColor(cat))}
      <span class="list-name">${RC.escapeHtml(DA.getName(ent))}</span>
    </a>`;
  }

  function subSectionHtml(title, entities, opts) {
    opts = opts || {};
    const rows = entities.map((e, i) => rowHtml(e, i + 1)).join("");
    const listHtml = `<div class="list-container">${rows || '<p class="muted" style="padding:16px">결과가 없습니다.</p>'}</div>`;
    if (opts.foldable) {
      return `
        <details class="activity-subsection">
          <summary>${RC.escapeHtml(title)} (${entities.length})</summary>
          ${listHtml}
        </details>
      `;
    }
    return `
      <div class="activity-subsection">
        <h3>${RC.escapeHtml(title)} (${entities.length})</h3>
        ${listHtml}
      </div>
    `;
  }

  function renderActivityCategory(list) {
    const groups = { "festival-root": [], program: [], edition: [], "work-activity": [] };
    list.forEach(e => {
      const k = DA.classifyActivity(e);
      if (groups[k]) groups[k].push(e);
    });
    groups.program.sort(byKoreanName);
    groups.edition.sort(byKoreanName);
    groups["work-activity"].sort(byKoreanName);

    const mainList = [].concat(groups["festival-root"], groups.program);
    const mainRows = mainList.map((e, i) => rowHtml(e, i + 1)).join("");

    return `
      <div class="category-page">
        <h2>축제·프로그램 (${list.length})</h2>
        <div class="list-container">${mainRows || '<p class="muted" style="padding:16px">결과가 없습니다.</p>'}</div>
        ${subSectionHtml("회차 더 보기", groups.edition, { foldable: true })}
        ${subSectionHtml("업무 활동 더 보기", groups["work-activity"], { foldable: true })}
      </div>
    `;
  }

  function renderRecordCategory(list) {
    const bucketDefs = (window.RECORD_BUCKETS || []).concat([{ key: "other", label: "기타" }]);
    const buckets = {};
    bucketDefs.forEach(b => { buckets[b.key] = []; });
    list.forEach(rec => {
      const key = window.RecordTaxonomy.getRecordBucket(rec);
      (buckets[key] || (buckets[key] = [])).push(rec);
    });

    const sections = bucketDefs.map(b => {
      const items = (buckets[b.key] || []).slice().sort(byKoreanName);
      if (!items.length) return "";
      return subSectionHtml(b.label, items, { foldable: true });
    }).join("");

    return `
      <div class="category-page">
        <h2>기록물 (${list.length})</h2>
        ${sections}
      </div>
    `;
  }

  function renderCategoryList(catKey, opts) {
    opts = opts || {};
    let list = getCategoryEntities(catKey);
    if (opts.filterIds) {
      const idSet = new Set(opts.filterIds);
      list = list.filter(e => idSet.has(e.id));
    }
    const def = (window.CATEGORY_DEFS || []).find(c => c.key === catKey);

    if (catKey === "activity" && !opts.filterIds) {
      return renderActivityCategory(list);
    }
    if (catKey === "record" && !opts.filterIds) {
      return renderRecordCategory(list);
    }

    list = list.slice().sort(byKoreanName);
    const rows = list.map((e, i) => rowHtml(e, i + 1)).join("");
    return `
      <div class="category-page">
        <h2>${RC.escapeHtml(def ? def.label : catKey)} (${list.length})</h2>
        <div class="list-container">${rows || '<p class="muted" style="padding:16px">결과가 없습니다.</p>'}</div>
      </div>
    `;
  }

  window.RenderCategory = { renderCategoryList, getCategoryEntities };
})();
