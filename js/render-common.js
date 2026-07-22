// Shared HTML-building helpers used by every render-*.js.
(function () {
  function escapeHtml(s) {
    if (s == null) return "";
    return String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function categoryColor(catKey) {
    const def = (window.CATEGORY_DEFS || []).find(c => c.key === catKey);
    return def ? def.color : "default";
  }

  function badge(text, colorKey) {
    return `<span class="badge badge-${colorKey || "default"}">${escapeHtml(text)}</span>`;
  }

  // A clickable pill (LOD-style linked value) — used for fields like a Record's
  // "기록물 유형" where the value is itself a browsable concept entity.
  function badgeLinkHtml(resolved, colorKey) {
    if (!resolved) return '<span class="muted">-</span>';
    if (resolved.external) return badge(resolved.label, colorKey);
    return `<a class="badge badge-${colorKey || "default"} badge-link" href="#/entity/${encodeURIComponent(resolved.id)}">${escapeHtml(resolved.name)}</a>`;
  }

  function refLinkHtml(resolved) {
    if (!resolved) return '<span class="muted">-</span>';
    if (resolved.external) {
      if (!resolved.url) return escapeHtml(resolved.label || "");
      return `<a class="ext-link" href="${escapeHtml(resolved.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(resolved.label || resolved.url)} ↗</a>`;
    }
    return `<a class="ref-link" href="#/entity/${encodeURIComponent(resolved.id)}">${escapeHtml(resolved.name)}</a>`;
  }

  function refListHtml(resolvedList) {
    if (!resolvedList || !resolvedList.length) return "";
    return `<div class="ref-list">${resolvedList.map(r => `<div class="ref-list-item">${refLinkHtml(r)}</div>`).join("")}</div>`;
  }

  function recordCardHtml(rec) {
    const DA = window.DataAccess;
    const title = DA.literalText(DA.firstProp(rec, "title")) || DA.getName(rec);
    const dateRef = DA.firstProp(rec, "hasCreationDate");
    const date = dateRef ? DA.formatDate(dateRef) : "";
    const subjectRef = DA.firstProp(rec, "hasOrHadSubject") || DA.firstProp(rec, "resultsOrResultedFrom");
    const subject = subjectRef ? DA.resolveRef(subjectRef) : null;
    return `<a class="card record-card" href="#/entity/${encodeURIComponent(rec.id)}">
      ${badge("기록물", categoryColor("record"))}
      <span class="card-title">${escapeHtml(title)}</span>
      ${subject && !subject.external ? `<span class="badge-secondary">${escapeHtml(subject.name)}</span>` : ""}
      ${date ? `<span class="card-date">${escapeHtml(date)}</span>` : ""}
    </a>`;
  }

  function recordListHtml(records) {
    if (!records || !records.length) return "";
    return `<div class="record-list">${records.map(recordCardHtml).join("")}</div>`;
  }

  function fileInfoHtml(instantiations) {
    const DA = window.DataAccess;
    return `<div class="file-info-list">${instantiations.map(inst => {
      const name = DA.literalText(DA.firstProp(inst, "name"));
      const extent = DA.literalText(DA.firstProp(inst, "instantiationExtent"));
      const carrierRef = DA.firstProp(inst, "hasCarrierType");
      const carrier = carrierRef ? DA.resolveRef(carrierRef) : null;
      const langRef = DA.firstProp(inst, "hasOrHadLanguage");
      const lang = langRef ? DA.resolveRef(langRef) : null;
      return `<div class="file-info-card">
        <div class="file-name">${escapeHtml(name)}</div>
        <div class="file-meta">
          ${extent ? `<span>분량: ${escapeHtml(extent)}</span>` : ""}
          ${carrier && !carrier.external ? `<span>매체 유형: ${escapeHtml(carrier.name)}</span>` : ""}
          ${lang && !lang.external ? `<span>언어: ${escapeHtml(lang.name)}</span>` : ""}
        </div>
      </div>`;
    }).join("")}</div>`;
  }

  function sectionRowHtml(sec) {
    let valueHtml = "";
    switch (sec.kind) {
      case "longtext": valueHtml = `<p class="longtext">${escapeHtml(sec.value)}</p>`; break;
      case "text": valueHtml = `<span>${escapeHtml(sec.value)}</span>`; break;
      case "badge": valueHtml = badge(sec.value); break;
      case "ref-link": valueHtml = refLinkHtml(sec.value); break;
      case "badge-ref": {
        const val = sec.value;
        const colorKey = (val && !val.external && val.entity)
          ? categoryColor(window.DataAccess.getEntityCategory(val.entity))
          : categoryColor("concept");
        valueHtml = val ? badgeLinkHtml(val, colorKey) : "";
        break;
      }
      case "ref-list": valueHtml = refListHtml(sec.value); break;
      case "record-list": valueHtml = recordListHtml(sec.value); break;
      case "file-info": valueHtml = fileInfoHtml(sec.value); break;
      case "ext-link": valueHtml = refLinkHtml(sec.value); break;
      default: valueHtml = "";
    }
    return `<div class="detail-row">
      <div class="detail-label">${escapeHtml(sec.label)}</div>
      <div class="detail-value">${valueHtml}</div>
    </div>`;
  }

  window.RenderCommon = {
    escapeHtml, badge, badgeLinkHtml, categoryColor, refLinkHtml, refListHtml,
    recordCardHtml, recordListHtml, fileInfoHtml, sectionRowHtml
  };
})();
