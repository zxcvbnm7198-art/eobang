// Entity detail page: dispatches to entity-schema.js's per-type field mapping,
// then draws each section generically by "kind" via render-common.js.
(function () {
  const DA = window.DataAccess;
  const ES = window.EntitySchema;
  const RC = window.RenderCommon;

  function renderDetail(id) {
    const ent = DA.getEntity(id);
    if (!ent) return `<div class="empty-state">존재하지 않는 항목입니다.</div>`;

    const name = DA.getName(ent);
    const subtype = ES.getEntitySubtypeLabel(ent);
    const cat = DA.getEntityCategory(ent);
    const sections = ES.getDetailSections(ent);

    return `
      <div class="detail-page">
        <div class="detail-header">
          ${RC.badge(subtype, RC.categoryColor(cat))}
          <h1>${RC.escapeHtml(name)}</h1>
        </div>
        <div class="detail-body">
          ${sections.length ? sections.map(RC.sectionRowHtml).join("") : '<p class="muted" style="padding:16px">추가 정보가 없습니다.</p>'}
        </div>
      </div>
    `;
  }

  window.RenderDetail = { renderDetail };
})();
