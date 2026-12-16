function createPartnersPieSvg(partnersEntries) {
  const total = partnersEntries.reduce((acc, [, count]) => acc + count, 0);
  const size = 104;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 38;
  const strokeWidth = 13;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="Brak wspólnych scen z innymi postaciami">
        <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#24104d" stroke-width="${strokeWidth}" />
      </svg>
    `;
  }

  let accumulatedOffset = 0;
  const circlesHtml = partnersEntries.map(([name, count], idx) => {
    const dashLength = (count / total) * circumference;
    const pct = Math.round((count / total) * 100);
    const color = getPartnerColor(name, idx);
    const circle = `
      <circle
        cx="${cx}"
        cy="${cy}"
        r="${radius}"
        fill="none"
        stroke="${color}"
        stroke-width="${strokeWidth}"
        stroke-dasharray="${dashLength.toFixed(2)} ${circumference.toFixed(2)}"
        stroke-dashoffset="${(-accumulatedOffset).toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})"
      >
        <title>${escapeHtml(name)}: ${count} (${pct}%)</title>
      </circle>
    `;
    accumulatedOffset += dashLength;
    return circle;
  }).join("");

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Wykres kołowy wspólnych postaci">
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#24104d" stroke-width="${strokeWidth}" />
      ${circlesHtml}
    </svg>
  `;
}

function renderCharactersStats() {
  const grid = document.getElementById("charactersGrid");

  grid.innerHTML = MAIN_CHARACTERS.map((char) => {
    const charScenes = scenesData.filter((s) => s.postacie.includes(char.name));
    const totalCount = charScenes.length;
    const doneCount = charScenes.filter((s) => s.status === "zakończona").length;
    const activeCount = charScenes.filter((s) => s.status === "w trakcie").length;
    const planCount = charScenes.filter((s) => s.status === "plan").length;

    const activeSection = charExpandedSectionMap.get(char.name) || null;
    const lore = CHARACTER_LORE_DATA[char.name] || { moce: [], umiejetnosci: [] };

    let expandedHtml = "";

    if (activeSection === "stats") {
      const partnersCount = new Map();
      charScenes.forEach((s) => {
        const others = [
          ...s.postacie.filter((p) => p !== char.name),
          ...s.goscie
        ];
        others.forEach((otherName) => {
          partnersCount.set(otherName, (partnersCount.get(otherName) || 0) + 1);
        });
      });

      const topPartners = Array.from(partnersCount.entries())
        .sort((a, b) => b[1] - a[1]);

      const totalPartnerLinks = topPartners.reduce((acc, [, count]) => acc + count, 0);

      const legendHtml = topPartners.length
        ? topPartners.map(([name, count], idx) => {
            const color = getPartnerColor(name, idx);
            const pct = totalPartnerLinks > 0 ? Math.round((count / totalPartnerLinks) * 100) : 0;
            return `
              <div class="pie-legend-item" title="${escapeHtml(name)}: ${count} (${pct}%)">
                ${createColorSparkBadge(color, 11)}
                <span>${escapeHtml(name)}: <strong>${count}</strong> (${pct}%)</span>
              </div>
            `;
          }).join("")
        : `<span class="detail-empty">Brak wspólnych scen z innymi postaciami.</span>`;

      const partnersChipsHtml = topPartners.length
        ? topPartners.map(([name, count]) => `<span class="partner-chip">${escapeHtml(name)} (${count})</span>`).join("")
        : `<span class="detail-empty">Brak wspólnych fabuł z innymi postaciami.</span>`;

      expandedHtml = `
        <div class="char-sec-panel">
          <div class="char-breakdown">
            Zakończone: <strong>${doneCount}</strong> • W trakcie: <strong>${activeCount}</strong> • Zaplanowane: <strong>${planCount}</strong>
          </div>

          <div class="char-chart-row">
            <div class="pie-wrap">
              ${createPartnersPieSvg(topPartners)}
            </div>
            <div class="pie-legend">
              ${legendHtml}
            </div>
          </div>

          <div>
            <span class="detail-label">Najczęściej pisali razem</span>
            <div class="partner-list">${partnersChipsHtml}</div>
          </div>
        </div>
      `;
    } else if (activeSection === "powers") {
      const powers = lore.moce || [];
      expandedHtml = `
        <div class="char-sec-panel">
          <div class="char-info-list">
            ${powers.length
              ? powers.map((p) => {
                  const metaParts = [];
                  if (p.duration) metaParts.push(`<strong>Czas Trwania:</strong> ${escapeHtml(p.duration)}`);
                  if (p.cooldown) metaParts.push(`<strong>Czas odpoczynku:</strong> ${escapeHtml(p.cooldown)}`);
                  const metaHtml = metaParts.length
                    ? `<div class="char-breakdown" style="margin-bottom:6px;">${metaParts.join(" • ")}</div>`
                    : "";

                  return `
                    <div class="char-info-item" style="--char-accent:${escapeAttr(char.color)}">
                      <div class="char-info-item-head">
                        <span class="char-info-title">${escapeHtml(p.name)}</span>
                        ${p.tag ? `<span class="char-info-tag">${escapeHtml(p.tag)}</span>` : ""}
                      </div>
                      ${metaHtml}
                      ${p.desc ? `<p class="char-info-desc">${escapeHtml(p.desc)}</p>` : ""}
                    </div>
                  `;
                }).join("")
              : `<p class="detail-empty" style="margin:0;">Brak wpisanych mocy dla tej postaci.</p>`}
          </div>
        </div>
      `;
    } else if (activeSection === "skills") {
      const skills = lore.umiejetnosci || [];
      expandedHtml = `
        <div class="char-sec-panel">
          <div class="char-info-list">
            ${skills.length
              ? skills.map((sk) => `
                  <div class="char-info-item" style="--char-accent:${escapeAttr(char.color)}">
                    <div class="char-info-item-head">
                      <span class="char-info-title">${escapeHtml(sk.name)}</span>
                      ${sk.tag ? `<span class="char-info-tag">${escapeHtml(sk.tag)}</span>` : ""}
                    </div>
                    ${sk.desc ? `<p class="char-info-desc">${escapeHtml(sk.desc)}</p>` : ""}
                  </div>
                `).join("")
              : `<p class="detail-empty" style="margin:0;">Brak wpisanych umiejętności dla tej postaci.</p>`}
          </div>
        </div>
      `;
    }

    return `
      <article class="char-stat-card">
        <div class="char-stat-head">
          <div class="char-stat-name">
            ${createColorSparkBadge(char.color, 14)}
            <span>${escapeHtml(char.name)}</span>
          </div>
          <span class="char-count-badge">Fabuły: ${totalCount}</span>
        </div>

        <div class="char-section-tabs" role="group" aria-label="Sekcje postaci ${escapeAttr(char.name)}">
          <button
            type="button"
            class="char-sec-btn ${activeSection === "stats" ? "active" : ""}"
            data-char-name="${escapeAttr(char.name)}"
            data-char-sec="stats"
          >
            <span>Statystyki</span>
            <span class="char-sec-caret">${activeSection === "stats" ? "▲" : "▼"}</span>
          </button>
          <button
            type="button"
            class="char-sec-btn ${activeSection === "powers" ? "active" : ""}"
            data-char-name="${escapeAttr(char.name)}"
            data-char-sec="powers"
          >
            <span>Moce</span>
            <span class="char-sec-caret">${activeSection === "powers" ? "▲" : "▼"}</span>
          </button>
          <button
            type="button"
            class="char-sec-btn ${activeSection === "skills" ? "active" : ""}"
            data-char-name="${escapeAttr(char.name)}"
            data-char-sec="skills"
          >
            <span>Umiejętności</span>
            <span class="char-sec-caret">${activeSection === "skills" ? "▲" : "▼"}</span>
          </button>
        </div>

        ${expandedHtml}
      </article>
    `;
  }).join("");

  grid.querySelectorAll(".char-sec-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cName = btn.dataset.charName;
      const sec = btn.dataset.charSec;
      const current = charExpandedSectionMap.get(cName) || null;
      charExpandedSectionMap.set(cName, current === sec ? null : sec);
      renderCharactersStats();
    });
  });
}
