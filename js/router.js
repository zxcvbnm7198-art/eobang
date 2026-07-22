// Hash-based router — works when index.html is opened via file:// (no server needed).
(function () {
  function parseHash() {
    let hash = location.hash || "#/";
    hash = hash.slice(1);
    const qIdx = hash.indexOf("?");
    const path = qIdx === -1 ? hash : hash.slice(0, qIdx);
    const queryStr = qIdx === -1 ? "" : hash.slice(qIdx + 1);
    return { path: path || "/", params: new URLSearchParams(queryStr) };
  }

  function setActiveTab(key) {
    document.querySelectorAll("#tab-bar .tab-item").forEach(el => {
      el.classList.toggle("active", el.dataset.key === key);
    });
  }

  function updateHeaderSearchValue(q) {
    const input = document.getElementById("header-search-input");
    if (input) input.value = q || "";
  }

  function handle() {
    const { path, params } = parseHash();
    const root = document.getElementById("app-root");
    const tabBar = document.getElementById("tab-bar");

    if (path === "/") {
      tabBar.classList.add("hidden");
      root.innerHTML = window.RenderHome.renderHome();
      window.RenderHome.afterRenderHome();
      updateHeaderSearchValue("");
      window.scrollTo(0, 0);
      return;
    }

    tabBar.classList.remove("hidden");

    const segs = path.split("/").filter(Boolean); // e.g. ["category","record"]

    if (segs[0] === "category" && segs[1]) {
      root.innerHTML = window.RenderCategory.renderCategoryList(segs[1]);
      setActiveTab(segs[1]);
      updateHeaderSearchValue("");
      window.scrollTo(0, 0);
      return;
    }

    if (segs[0] === "entity" && segs[1]) {
      const id = decodeURIComponent(segs[1]);
      root.innerHTML = window.RenderDetail.renderDetail(id);
      const ent = window.DataAccess.getEntity(id);
      setActiveTab(ent ? window.DataAccess.getEntityCategory(ent) : null);
      updateHeaderSearchValue("");
      window.scrollTo(0, 0);
      return;
    }

    if (segs[0] === "search") {
      const q = params.get("q") || "";
      const cat = params.get("cat") || null;
      root.innerHTML = window.RenderSearch.renderSearchResults(q, cat);
      setActiveTab(cat);
      updateHeaderSearchValue(q);
      window.scrollTo(0, 0);
      return;
    }

    root.innerHTML = '<div class="empty-state">페이지를 찾을 수 없습니다.</div>';
  }

  window.Router = { handle };
})();
