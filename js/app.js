(function () {
  function buildTabBar() {
    const tabBar = document.getElementById("tab-bar");
    tabBar.innerHTML = (window.CATEGORY_DEFS || []).map(c => `
      <a class="tab-item" data-key="${c.key}" href="#/category/${c.key}">
        <span class="tab-icon">${c.icon}</span>
        <span class="tab-label">${c.label}</span>
      </a>
    `).join("");
  }

  function wireHeaderSearch() {
    const form = document.getElementById("header-search-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const q = document.getElementById("header-search-input").value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    buildTabBar();
    wireHeaderSearch();
    window.SearchIndex.getIndex(); // warm the index once at boot
    window.addEventListener("hashchange", window.Router.handle);
    window.Router.handle(); // handle initial URL (hashchange doesn't fire on load)
  });
})();
