// Integrated search page: category tabs (with live counts) pinned at the top,
// grouped result sections beneath — mirrors the "검색결과 제시" reference screenshot.
(function () {
  const DA = window.DataAccess;
  const RC = window.RenderCommon;
  const ES = window.EntitySchema;

  function renderSearchResults(query, catFilter) {
    const q = (query || "").trim();
    const idx = window.SearchIndex.getIndex();
    const matched = q ? idx.filter(item => window.SearchIndex.matchesQuery(item, q)) : [];

    if (catFilter) {
      const ids = matched.filter(e => e.categoryKey === catFilter).map(e => e.id);
      return `
        <div class="search-page">
          <p class="search-summary">'${RC.escapeHtml(q)}' 에 대한 ${(window.CATEGORY_DEFS.find(c=>c.key===catFilter)||{}).label || catFilter} 결과 ${ids.length}건</p>
          <p><a class="ref-link" href="#/search?q=${encodeURIComponent(q)}">‹ 전체 결과로</a></p>
          ${window.RenderCategory.renderCategoryList(catFilter, { filterIds: ids })}
        </div>
      `;
    }

    const counts = {};
    let total = 0;
    (window.CATEGORY_DEFS || []).forEach(c => { counts[c.key] = 0; });
    matched.forEach(e => { counts[e.categoryKey] = (counts[e.categoryKey] || 0) + 1; total++; });

    const tabsHtml = `
      <div class="search-tabs">
        <span class="search-tab active">전체(${total})</span>
        ${(window.CATEGORY_DEFS || []).map(c =>
          `<a class="search-tab" href="#/search?q=${encodeURIComponent(q)}&cat=${c.key}">${RC.escapeHtml(c.label)}(${counts[c.key] || 0})</a>`
        ).join("")}
      </div>
    `;

    const sections = (window.CATEGORY_DEFS || []).map(c => {
      const items = matched.filter(e => e.categoryKey === c.key).slice(0, 3);
      if (!items.length) return "";
      const cards = items.map(item => {
        const ent = DA.getEntity(item.id);
        const subtype = ES.getEntitySubtypeLabel(ent);
        return `<a class="card search-result-card" href="#/entity/${encodeURIComponent(ent.id)}">
          ${RC.badge(subtype, c.color)}
          <span class="card-title">${RC.escapeHtml(DA.getName(ent))}</span>
          ${item.dateSort ? `<span class="card-date">${RC.escapeHtml(item.dateSort)}</span>` : ""}
        </a>`;
      }).join("");
      return `
        <div class="search-section">
          <div class="search-section-header">
            <h3>${RC.escapeHtml(c.label)}(${counts[c.key]})</h3>
            <a class="more-link" href="#/search?q=${encodeURIComponent(q)}&cat=${c.key}">더보기 &gt;</a>
          </div>
          <div class="search-cards">${cards}</div>
        </div>
      `;
    }).join("");

    return `
      <div class="search-page">
        <p class="search-summary">'${RC.escapeHtml(q)}' 에 대해 총 ${total} 건이 검색되었습니다.</p>
        ${tabsHtml}
        <div class="search-sections">${sections || '<p class="muted">검색 결과가 없습니다.</p>'}</div>
      </div>
    `;
  }

  window.RenderSearch = { renderSearchResults };
})();
