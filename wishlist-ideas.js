function renderTagBar(barId, baseTags, selectedTag, onSelectTag) {
  const bar = document.getElementById(barId);
  bar.innerHTML = "";

  const allTags = [
    "ALL",
    ...baseTags,
    ...MAIN_CHARACTERS.map((c) => c.name)
  ];

  allTags.forEach((tag) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tag-pill-btn ${selectedTag === tag ? "active" : ""}`;
    btn.textContent = tag === "ALL" ? "Wszystkie tagi" : tag;
    btn.onclick = () => onSelectTag(tag);
    bar.appendChild(btn);
  });
}

function renderTaggedNotes(gridId, viewPrefix, items, selectedTag) {
  const grid = document.getElementById(gridId);

  const indexedItems = items.map((item, idx) => ({ ...item, _idx: idx }));
  const filtered = indexedItems.filter((item) => {
    const matchesCharacterFilter =
      activeFilter === "ALL" || item.tagi.some((t) => t.toLowerCase() === activeFilter.toLowerCase());
    const matchesSelectedTag =
      selectedTag === "ALL" || item.tagi.some((t) => t.toLowerCase() === selectedTag.toLowerCase());
    return matchesCharacterFilter && matchesSelectedTag;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="note-card"><p class="detail-empty">Brak wpisów dla wybranego tagu lub postaci.</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map((item) => `
    <article class="note-card" data-note-key="${viewPrefix}-${item._idx}">
      <div class="note-card-top">
        <h3>${escapeHtml(item.tytul)}</h3>
      </div>
      ${item.opis ? `<p class="note-desc">${escapeHtml(item.opis)}</p>` : ""}
      <div class="note-tags-row">
        ${item.tagi.length
          ? item.tagi.map((t) => `<span class="note-badge">${escapeHtml(t)}</span>`).join("")
          : `<span class="note-meta">Bez tagów</span>`}
      </div>
    </article>
  `).join("");
}
