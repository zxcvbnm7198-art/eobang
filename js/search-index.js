// Builds a flat search index once at boot and provides substring/AND matching.
(function () {
  const DA = window.DataAccess;
  let INDEX = null;

  function buildIndex() {
    const items = [];
    const data = window.EBANG_DATA;
    for (const id in data.entities) {
      const ent = data.entities[id];
      const cat = DA.getEntityCategory(ent);
      if (!cat) continue;
      if (!DA.isBrowsableInCategory(ent)) continue;

      const title = DA.getName(ent);
      let text = title;
      ["generalDescription", "history", "scopeAndContent"].forEach(p => {
        const v = DA.firstProp(ent, p);
        if (v) text += " " + DA.literalText(v);
      });
      ["hasCreator", "hasOrHadSubject"].forEach(p => {
        const v = DA.firstProp(ent, p);
        if (v) {
          const r = DA.resolveRef(v);
          if (r && !r.external) text += " " + r.name;
        }
      });

      let dateSort = "";
      const dateRef = DA.firstProp(ent, "hasCreationDate");
      if (dateRef) dateSort = DA.formatDate(dateRef);

      items.push({
        id,
        categoryKey: cat,
        title,
        dateSort,
        searchText: text.toLowerCase()
      });
    }
    return items;
  }

  function getIndex() {
    if (!INDEX) INDEX = buildIndex();
    return INDEX;
  }

  function matchesQuery(item, query) {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return false;
    return tokens.every(t => item.searchText.indexOf(t) !== -1);
  }

  window.SearchIndex = { getIndex, matchesQuery };
})();
