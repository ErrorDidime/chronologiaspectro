function renderHome() {
  const statsEl = document.getElementById("homeStats");
  const activeListEl = document.getElementById("homeActiveScenes");
  const previewListEl = document.getElementById("homeNotesPreview");
  const playerFiltersEl = document.getElementById("homePlayerFilters");

  const selectedGroup = HOME_PLAYER_GROUPS.find((g) => g.name === activeHomePlayerFilter) || null;

  const statsScenes = selectedGroup
    ? scenesData.filter((s) => s.postacie.some((p) => selectedGroup.characters.includes(p)))
    : scenesData;

  const total = statsScenes.length;
  const inProg = statsScenes.filter((s) => s.status === "w trakcie").length;
  const planned = statsScenes.filter((s) => s.status === "plan").length;
  const done = statsScenes.filter((s) => s.status === "zakończona").length;

  statsEl.innerHTML = `
    <div class="stat-pill"><strong>${total}</strong>Wszystkich scen</div>
    <div class="stat-pill"><strong>${inProg}</strong>W trakcie</div>
    <div class="stat-pill"><strong>${planned}</strong>Zaplanowanych</div>
    <div class="stat-pill"><strong>${done}</strong>Zakończonych</div>
  `;

  if (playerFiltersEl) {
    playerFiltersEl.innerHTML = "";

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `filter-btn ${activeHomePlayerFilter === "ALL" ? "active" : ""}`;
    allBtn.textContent = "Wszyscy";
    allBtn.onclick = () => {
      activeHomePlayerFilter = "ALL";
      renderHome();
    };
    playerFiltersEl.appendChild(allBtn);

    HOME_PLAYER_GROUPS.forEach((grp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-btn ${activeHomePlayerFilter === grp.name ? "active" : ""}`;
      btn.title = `Postacie: ${grp.characters.join(", ")}`;
      btn.innerHTML = `${createColorSparkBadge(grp.color, 11)}${escapeHtml(grp.name)}`;
      btn.onclick = () => {
        activeHomePlayerFilter = activeHomePlayerFilter === grp.name ? "ALL" : grp.name;
        renderHome();
      };
      playerFiltersEl.appendChild(btn);
    });
  }

  const inProgressScenes = [...scenesData]
    .filter((s) => s.status === "w trakcie")
    .filter((s) => {
      if (!selectedGroup) return true;
      return s.postacie.some((p) => selectedGroup.characters.includes(p));
    })
    .sort((a, b) => b.kolejnosc - a.kolejnosc);

  activeListEl.innerHTML = "";
  if (inProgressScenes.length === 0) {
    const emptyMsg = selectedGroup
      ? `Brak trwających fabuł dla postaci: ${selectedGroup.characters.join(", ")}.`
      : "Brak scen aktualnie oznaczonych jako „w trakcie”.";
    activeListEl.innerHTML = `<div class="active-scene-tile" style="grid-column:1/-1;min-height:auto;"><span class="detail-empty">${escapeHtml(emptyMsg)}</span></div>`;
  } else {
    inProgressScenes.forEach((s) => {
      const accent = getSceneAccentColor(s);
      const neon = lightenHex(accent, 0.55);
      const itemEl = document.createElement("div");
      itemEl.className = "active-scene-tile";
      itemEl.innerHTML = `
        <div class="mini-item-main">
          <div class="active-scene-tile-title">#${escapeHtml(s.kolejnoscLabel)} — ${escapeHtml(s.tytul)}</div>
          <div class="mini-item-meta">${escapeHtml([...s.postacie, ...s.goscie].join(", ") || "Bez uczestników")}</div>
        </div>
      `;

      if (s.link) {
        const linkBtn = document.createElement("a");
        linkBtn.className = "go-scene-btn";
        linkBtn.href = s.link;
        linkBtn.target = "_blank";
        linkBtn.rel = "noopener noreferrer";
        linkBtn.style.setProperty("--btn-color", accent);
        linkBtn.style.setProperty("--btn-neon", neon);
        linkBtn.innerHTML = `${createSmallSparkSvg(accent)}<span>Przejdź do fabuły</span>`;
        itemEl.appendChild(linkBtn);
      } else {
        const fallbackBtn = document.createElement("button");
        fallbackBtn.type = "button";
        fallbackBtn.className = "go-scene-btn";
        fallbackBtn.style.setProperty("--btn-color", accent);
        fallbackBtn.style.setProperty("--btn-neon", neon);
        fallbackBtn.innerHTML = `${createSmallSparkSvg(accent)}<span>Przejdź do fabuły</span>`;
        fallbackBtn.onclick = () => openSceneInTimeline(s);
        itemEl.appendChild(fallbackBtn);
      }

      activeListEl.appendChild(itemEl);
    });
  }

  const combinedPreview = [
    ...wishlistData.slice(0, 2).map((w, idx) => ({
      kind: "Życzenie",
      tytul: w.tytul,
      meta: w.tagi.join(", ") || "Bez tagów",
      onClick: () => openNoteInTab("wishlist", idx)
    })),
    ...ideasData.slice(0, 2).map((i, idx) => ({
      kind: "Pomysł",
      tytul: i.tytul,
      meta: i.tagi.join(", ") || "Bez tagów",
      onClick: () => openNoteInTab("ideas", idx)
    })),
    ...customNotesData.slice(0, 2).map((n) => ({
      kind: "Notatka",
      tytul: n.title,
      meta: n.content ? n.content.split("\n")[0] : "Notatka z dokumentu",
      onClick: () => openCustomNoteById(n.id)
    }))
  ];

  const lavenderAccent = "#a78bfa";
  const lavenderNeon = "#ddd6fe";

  previewListEl.innerHTML = "";
  combinedPreview.forEach((item) => {
    const rowEl = document.createElement("div");
    rowEl.className = "mini-item";
    rowEl.innerHTML = `
      <div class="mini-item-main">
        <div><strong>[${escapeHtml(item.kind)}]</strong> ${escapeHtml(item.tytul)}</div>
        <div class="mini-item-meta">${escapeHtml(item.meta)}</div>
      </div>
    `;

    const jumpBtn = document.createElement("button");
    jumpBtn.type = "button";
    jumpBtn.className = "go-scene-btn";
    jumpBtn.style.setProperty("--btn-color", lavenderAccent);
    jumpBtn.style.setProperty("--btn-neon", lavenderNeon);
    jumpBtn.innerHTML = `${createSmallSparkSvg(lavenderAccent)}<span>Zobacz opis →</span>`;
    jumpBtn.onclick = item.onClick;

    rowEl.appendChild(jumpBtn);
    previewListEl.appendChild(rowEl);
  });
}
