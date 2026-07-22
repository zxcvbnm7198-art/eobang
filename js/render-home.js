(function () {
  function renderHome() {
    const links = (window.CATEGORY_DEFS || []).map(c => `
      <a class="home-category-link" href="#/category/${c.key}">
        <span class="home-category-icon">${c.icon}</span>
        <span class="home-category-label">${c.label}</span>
      </a>
    `).join("");

    return `
      <div class="home-hero">
        <div class="hero-overlay">
          <p class="hero-eyebrow">Gwangalli Eobang Festival Archive</p>
          <h1>광안리 어방축제 아카이브</h1>
          <form id="home-search-form" class="hero-search-form">
            <input type="text" id="home-search-input" placeholder="검색어를 입력하세요." autocomplete="off">
            <button type="submit">검색</button>
          </form>
          <div class="home-category-links">${links}</div>
        </div>
      </div>
    `;
  }

  function afterRenderHome() {
    const form = document.getElementById("home-search-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const q = document.getElementById("home-search-input").value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });
  }

  window.RenderHome = { renderHome, afterRenderHome };
})();
