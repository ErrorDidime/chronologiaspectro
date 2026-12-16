function normalizeLevelName(rawLevel) {
  const cleaned = String(rawLevel || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  const lower = cleaned.toLowerCase();
  if (lower.includes("podstawow")) return "podstawowe";
  if (lower.includes("zaklinacz")) return "zaklinaczy";
  if (lower.includes("mistrzow")) return "mistrzowskie";
  if (lower.includes("arcymistrz")) return "arcymistrzowskie";
  if (lower.includes("moździerz") || lower.includes("mozdzierz")) return "Moździerz";
  if (lower.includes("palnik")) return "Palnik";
  if (lower.includes("alembik")) return "Alembik";
  if (lower.includes("retorta")) return "Retorta";
  return cleaned;
}

function getLevelSortRank(levelName, dynamicOrderMap) {
  const norm = normalizeLevelName(levelName).toLowerCase();
  if (KNOWN_LEVEL_ORDER.has(norm)) {
    return KNOWN_LEVEL_ORDER.get(norm);
  }
  if (dynamicOrderMap && dynamicOrderMap.has(norm)) {
    return 100 + dynamicOrderMap.get(norm);
  }
  return 999;
}

function formatPolishPlural(n, forms) {
  const abs = Math.abs(Math.floor(n));
  if (abs === 1) return `${abs} ${forms[0]}`;
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${abs} ${forms[1]}`;
  }
  return `${abs} ${forms[2]}`;
}

function buildAffordabilitySummary(summary) {
  const pts = Math.max(0, Number(summary.points) || 0);
  const isAlchemy = String(summary.domain || "").toLowerCase() === "alchemia";

  if (isAlchemy) {
    const options = ALCHEMY_PRICES
      .map((item) => {
        const count = Math.floor(pts / item.cost);
        return count > 0 ? formatPolishPlural(count, item.forms) : null;
      })
      .filter(Boolean);

    if (options.length === 0) {
      return `<strong>Na co stać za ${pts} pkt:</strong> Brak wystarczających punktów na stworzenie eliksiru (min. 6 pkt).`;
    }
    return `<strong>Na co stać za ${pts} pkt:</strong> ${options.join(" lub ")}`;
  }

  const energy = summary.energy !== null && summary.energy !== undefined ? Math.max(0, Number(summary.energy) || 0) : 0;
  const options = ENCHANTING_PRICES
    .map((item) => {
      const byPts = Math.floor(pts / item.cost);
      const byEnergy = item.energyCost > 0 ? Math.floor(energy / item.energyCost) : Infinity;
      const count = Math.min(byPts, byEnergy);
      return count > 0 ? formatPolishPlural(count, item.forms) : null;
    })
    .filter(Boolean);

  const headerLabel = `Na co stać za ${pts} pkt i ${energy} ME:`;
  if (options.length === 0) {
    return `<strong>${headerLabel}</strong> Brak wystarczających punktów na stworzenie formuły lub zaklętego przedmiotu.`;
  }
  return `<strong>${headerLabel}</strong> ${options.join(" lub ")}`;
}

function parseCraftSheetCsv(text) {
  const matrix = parseRawCsvMatrix(text);
  if (!matrix || matrix.length < 3) return null;

  let statusDate = FALLBACK_CRAFT_STATE.statusDate;
  const crafters = [];
  const ownedEntries = [];
  let mode = "none";

  for (const rawRow of matrix) {
    const cells = rawRow.map((c) => String(c ?? "").trim());
    if (cells.every((c) => c === "")) continue;

    const c0 = cells[0].toLowerCase();
    const c1 = (cells[1] || "").toLowerCase();
    const c2 = (cells[2] || "").toLowerCase();

    if (c0.startsWith("stan na")) {
      if (cells[1]) statusDate = cells[1];
      continue;
    }

    if (c0 === "postać" || c0 === "postac") {
      mode = "crafters";
      continue;
    }

    if ((c0 === "imie" || c0 === "imię" || c0 === "postać" || c0 === "postac") && (c1 === "poziom" || c2 === "nazwa")) {
      mode = "items";
      continue;
    }

    if (mode === "crafters") {
      if (c0 === "razem" || c0.includes("posiadane") || c0.includes("szczegół") || c0.includes("szczegol")) {
        mode = "none";
        continue;
      }
      const name = cells[0];
      const domain = cells[1] || "";
      const ptsNum = Number(String(cells[2] || "0").replace(",", "."));
      const energyRaw = String(cells[3] || "").trim();
      const energyNum = energyRaw && energyRaw !== "—" && energyRaw !== "-" && Number.isFinite(Number(energyRaw.replace(",", ".")))
        ? Number(energyRaw.replace(",", "."))
        : null;

      if (name && domain) {
        crafters.push({
          name,
          domain,
          points: Number.isFinite(ptsNum) ? ptsNum : 0,
          energy: energyNum
        });
      }
    } else if (mode === "items") {
      const character = mainCanonicalMap.get(cells[0].toLowerCase()) || cells[0];
      const level = normalizeLevelName(cells[1]);
      const name = cells[2];
      const qty = Number(String(cells[3] || "1").replace(",", ".")) || 1;

      if (character && level && name) {
        ownedEntries.push({ character, level, name, qty });
      }
    }
  }

  if (crafters.length === 0 && ownedEntries.length === 0) return null;

  return {
    statusDate,
    crafters: crafters.length ? crafters : [...FALLBACK_CRAFT_STATE.crafters],
    ownedEntries: ownedEntries.length ? ownedEntries : [...FALLBACK_CRAFT_STATE.ownedEntries]
  };
}

function findBestCatalogIndex(catalog, targetName) {
  const normTarget = normalizeLookupName(targetName);
  if (!normTarget) return -1;

  const exactIdx = catalog.findIndex((it) => normalizeLookupName(it.name) === normTarget);
  if (exactIdx !== -1) return exactIdx;

  const prefixIdx = catalog.findIndex((it) => {
    const normItem = normalizeLookupName(it.name);
    return normTarget.startsWith(normItem) || normItem.startsWith(normTarget);
  });
  if (prefixIdx !== -1) return prefixIdx;

  const targetWords = normTarget.split(" ").filter((w) => w.length > 2);
  let bestIdx = -1;
  let bestScore = 0;

  catalog.forEach((it, idx) => {
    const normItem = normalizeLookupName(it.name);
    const score = targetWords.reduce((acc, w) => (normItem.includes(w) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });

  return bestScore > 0 ? bestIdx : -1;
}

function openCraftCatalogItem(itemName, domain) {
  const isAlchemy = String(domain || "").toLowerCase() === "alchemia";
  const targetSubtab = isAlchemy ? "potions" : "formulas";
  const catalog = isAlchemy ? ALCHEMY_CATALOG : FORMULAS_CATALOG;

  if (isAlchemy) {
    selectedAlchemyLevels.clear();
    selectedAlchemyTypes.clear();
    alchemySearchQuery = "";
  } else {
    selectedFormulaLevels.clear();
    selectedFormulaTypes.clear();
    formulaSearchQuery = "";
  }

  activeCraftSubtab = targetSubtab;
  document.querySelectorAll(".craft-subtab").forEach((t) => {
    t.classList.toggle("active", t.dataset.craftSubtab === activeCraftSubtab);
  });

  renderCraftTab();

  const matchedIdx = findBestCatalogIndex(catalog, itemName);
  if (matchedIdx === -1) return;

  requestAnimationFrame(() => {
    const cardEl = document.querySelector(`[data-craft-catalog-idx="${targetSubtab}-${matchedIdx}"]`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
      cardEl.classList.add("highlight-flash");
      setTimeout(() => {
        cardEl.classList.remove("highlight-flash");
      }, 2200);
    }
  });
}

function renderCatalogCardsHtml(items, subtabPrefix = "") {
  if (!items.length) {
    return `<div class="note-card"><p class="detail-empty">Brak pozycji spełniających wybrane filtry.</p></div>`;
  }

  return items.map((item) => `
    <article class="alchemy-card" data-craft-catalog-idx="${escapeAttr(subtabPrefix ? `${subtabPrefix}-${item._catalogIdx}` : String(item._catalogIdx))}">
      <div>
        <div class="alchemy-card-head">
          <h3 class="alchemy-card-name">${escapeHtml(item.name)}</h3>
          <span class="alchemy-card-sub">${escapeHtml(item.subtitle)}</span>
        </div>
        <div class="note-tags-row" style="margin-top:8px;margin-bottom:10px;">
          <span class="note-badge">${escapeHtml(item.level)}</span>
          ${(item.types || []).map((t) => `<span class="note-badge">${escapeHtml(t)}</span>`).join("")}
        </div>
        <div class="alchemy-card-body">
          ${(item.details || []).map((d) => `
            <p>
              <strong>${escapeHtml(d.label)}:</strong>
              ${d.label === "Składnik specjalny"
                ? `<span class="alchemy-special-tag">${escapeHtml(d.text)}</span>`
                : escapeHtml(d.text)}
            </p>
          `).join("")}
        </div>
      </div>
      <div class="alchemy-card-footer">
        <span class="alchemy-cost-badge">${escapeHtml(item.cost)}</span>
      </div>
    </article>
  `).join("");
}

function renderCraftTab() {
  const container = document.getElementById("craftContent");
  const dateEl = document.getElementById("craftStatusDate");
  if (dateEl) {
    dateEl.textContent = `Stan na ${craftState.statusDate}`;
  }

  if (activeCraftSubtab === "crafters") {
    const dynamicOrderMap = new Map();
    let nextDynamicIdx = 1;
    (craftState.ownedEntries || []).forEach((entry) => {
      const norm = normalizeLevelName(entry.level).toLowerCase();
      if (norm && !KNOWN_LEVEL_ORDER.has(norm) && !dynamicOrderMap.has(norm)) {
        dynamicOrderMap.set(norm, nextDynamicIdx++);
      }
    });

    container.innerHTML = `
      <div class="craft-groups">
        ${CRAFT_THREADS.map((thread) => {
          const cardsHtml = thread.characters.map((charName) => {
            const charObj = MAIN_CHARACTERS.find((c) => c.name === charName);
            const color = charObj ? charObj.color : "#a78bfa";
            const summary = craftState.crafters.find(
              (c) => c.name.toLowerCase() === charName.toLowerCase()
            ) || {
              name: charName,
              domain: thread.domain,
              points: 0,
              energy: thread.domain === "Zaklinanie" ? 0 : null
            };

            const charItems = (craftState.ownedEntries || []).filter(
              (it) => it.character.toLowerCase() === charName.toLowerCase()
            );

            const groupedByLevel = new Map();
            charItems.forEach((it) => {
              const lvl = normalizeLevelName(it.level) || "Inne";
              if (!groupedByLevel.has(lvl)) groupedByLevel.set(lvl, []);
              groupedByLevel.get(lvl).push(`${it.name} (${it.qty})`);
            });

            const sortedLevels = Array.from(groupedByLevel.entries()).sort(([lvlA], [lvlB]) => {
              const rA = getLevelSortRank(lvlA, dynamicOrderMap);
              const rB = getLevelSortRank(lvlB, dynamicOrderMap);
              if (rA !== rB) return rA - rB;
              return lvlA.localeCompare(lvlB, "pl");
            });

            const levelsHtml = sortedLevels.length > 0
              ? sortedLevels.map(([lvlLabel, list]) => {
                  const buttonsHtml = list.map((entry) => {
                    const match = entry.match(/^(.*?)\s*\((\d+)\)$/);
                    const cleanName = match ? match[1].trim() : entry.trim();
                    const qtyPart = match ? ` (${match[2]})` : "";
                    return `<button type="button" class="craft-item-link" data-jump-craft-name="${escapeAttr(cleanName)}" data-jump-craft-domain="${escapeAttr(thread.domain)}">${escapeHtml(cleanName)}</button>${escapeHtml(qtyPart)}`;
                  }).join(", ");

                  return `
                    <div class="craft-level-line">
                      <strong>${escapeHtml(lvlLabel)}:</strong> ${buttonsHtml}
                    </div>
                  `;
                }).join("")
              : `<div class="craft-level-line"><span class="detail-empty">Brak wpisanych pozycji.</span></div>`;

            const pointsLabel = summary.domain === "Alchemia" ? "Punkty Składników" : "Punkty Zaklinania";
            const energyBadge = summary.energy !== null
              ? `<span class="craft-energy-pill">Magiczna Energia: ${summary.energy}</span>`
              : "";

            return `
              <article class="craft-char-card">
                <div class="craft-char-top">
                  <div class="char-stat-name">
                    ${createColorSparkBadge(color, 14)}
                    <span>${escapeHtml(charName)}</span>
                  </div>
                  <div class="craft-badges-wrap">
                    <span class="craft-points-pill">${pointsLabel}: ${summary.points}</span>
                    ${energyBadge}
                  </div>
                </div>

                <div class="craft-levels">
                  ${levelsHtml}
                </div>

                <div class="craft-afford-box">
                  ${buildAffordabilitySummary(summary)}
                </div>
              </article>
            `;
          }).join("");

          return `
            <section class="craft-group-box">
              <div class="craft-group-head">
                <h3>${escapeHtml(thread.title)}</h3>
                <a class="go-scene-btn" href="${escapeAttr(thread.url)}" target="_blank" rel="noopener noreferrer">
                  <span>Otwórz wątek na forum ↗</span>
                </a>
              </div>
              <div class="craft-cards-grid">
                ${cardsHtml}
              </div>
            </section>
          `;
        }).join("")}
      </div>
    `;

    container.querySelectorAll("[data-jump-craft-name]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openCraftCatalogItem(btn.dataset.jumpCraftName, btn.dataset.jumpCraftDomain);
      });
    });

    return;
  }

  if (activeCraftSubtab === "potions") {
    const aq = alchemySearchQuery.trim().toLowerCase();
    const indexedPotions = ALCHEMY_CATALOG.map((item, idx) => ({ ...item, _catalogIdx: idx }));
    const filteredPotions = indexedPotions.filter((item) => {
      const matchesLevel =
        selectedAlchemyLevels.size === 0 || selectedAlchemyLevels.has(item.level);
      const matchesType =
        selectedAlchemyTypes.size === 0 ||
        (item.types || []).some((t) => selectedAlchemyTypes.has(t));
      const detailsText = (item.details || []).map((d) => `${d.label} ${d.text}`).join(" ");
      const matchesQuery =
        !aq ||
        `${item.name} ${item.subtitle} ${item.level} ${(item.types || []).join(" ")} ${detailsText} ${item.cost}`
          .toLowerCase()
          .includes(aq);
      return matchesLevel && matchesType && matchesQuery;
    });

    container.innerHTML = `
      <div class="alchemy-filter-panel">
        <div class="alchemy-filter-row">
          <span class="alchemy-filter-label">Szukaj:</span>
          <input
            type="text"
            class="alchemy-search-input"
            id="alchemySearchInput"
            value="${escapeAttr(alchemySearchQuery)}"
            placeholder="Wpisz nazwę eliksiru, narzędzia, typ lub działanie..."
          />
        </div>

        <div class="alchemy-filter-row">
          <span class="alchemy-filter-label">Poziom:</span>
          ${ALCHEMY_LEVEL_FILTERS.map((lvl) => `
            <button
              type="button"
              class="tag-pill-btn ${selectedAlchemyLevels.has(lvl) ? "active" : ""}"
              data-alchemy-level="${escapeAttr(lvl)}"
            >
              ${escapeHtml(lvl)}
            </button>
          `).join("")}
        </div>

        <div class="alchemy-filter-row">
          <span class="alchemy-filter-label">Typ:</span>
          ${ALCHEMY_TYPE_FILTERS.map((tp) => `
            <button
              type="button"
              class="tag-pill-btn ${selectedAlchemyTypes.has(tp) ? "active" : ""}"
              data-alchemy-type="${escapeAttr(tp)}"
            >
              ${escapeHtml(tp)}
            </button>
          `).join("")}
          ${(selectedAlchemyLevels.size > 0 || selectedAlchemyTypes.size > 0 || alchemySearchQuery.trim() !== "")
            ? `<button type="button" class="tag-pill-btn" id="clearAlchemyFiltersBtn">Wyczyść filtry</button>`
            : ""}
        </div>
      </div>

      <div class="sub" style="margin-bottom:12px;">
        Wyświetlono ${filteredPotions.length} z ${ALCHEMY_CATALOG.length} pozycji.
      </div>

      <div class="alchemy-grid">
        ${renderCatalogCardsHtml(filteredPotions, "potions")}
      </div>
    `;

    const alchemySearchEl = document.getElementById("alchemySearchInput");
    if (alchemySearchEl) {
      alchemySearchEl.addEventListener("input", () => {
        alchemySearchQuery = alchemySearchEl.value;
        renderCraftTab();
        const refreshedEl = document.getElementById("alchemySearchInput");
        if (refreshedEl) {
          refreshedEl.focus();
          refreshedEl.setSelectionRange(refreshedEl.value.length, refreshedEl.value.length);
        }
      });
    }

    container.querySelectorAll("[data-alchemy-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = btn.dataset.alchemyLevel;
        if (selectedAlchemyLevels.has(lvl)) selectedAlchemyLevels.delete(lvl);
        else selectedAlchemyLevels.add(lvl);
        renderCraftTab();
      });
    });

    container.querySelectorAll("[data-alchemy-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tp = btn.dataset.alchemyType;
        if (selectedAlchemyTypes.has(tp)) selectedAlchemyTypes.delete(tp);
        else selectedAlchemyTypes.add(tp);
        renderCraftTab();
      });
    });

    const clearBtn = document.getElementById("clearAlchemyFiltersBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        selectedAlchemyLevels.clear();
        selectedAlchemyTypes.clear();
        alchemySearchQuery = "";
        renderCraftTab();
      });
    }

    return;
  }

  const q = formulaSearchQuery.trim().toLowerCase();
  const indexedFormulas = FORMULAS_CATALOG.map((item, idx) => ({ ...item, _catalogIdx: idx }));
  const filteredFormulas = indexedFormulas.filter((item) => {
    const matchesLevel =
      selectedFormulaLevels.size === 0 || selectedFormulaLevels.has(item.level);
    const matchesType =
      selectedFormulaTypes.size === 0 ||
      (item.types || []).some((t) => selectedFormulaTypes.has(t));
    const detailsText = (item.details || []).map((d) => `${d.label} ${d.text}`).join(" ");
    const matchesQuery =
      !q ||
      `${item.name} ${item.subtitle} ${item.level} ${(item.types || []).join(" ")} ${detailsText} ${item.cost}`
        .toLowerCase()
        .includes(q);
    return matchesLevel && matchesType && matchesQuery;
  });

  container.innerHTML = `
    <div class="alchemy-filter-panel">
      <div class="alchemy-filter-row">
        <span class="alchemy-filter-label">Szukaj:</span>
        <input
          type="text"
          class="alchemy-search-input"
          id="formulaSearchInput"
          value="${escapeAttr(formulaSearchQuery)}"
          placeholder="Wpisz nazwę formuły, receptury lub efekt..."
        />
      </div>

      <div class="alchemy-filter-row">
        <span class="alchemy-filter-label">Poziom:</span>
        ${FORMULA_LEVEL_FILTERS.map((lvl) => `
          <button
            type="button"
            class="tag-pill-btn ${selectedFormulaLevels.has(lvl) ? "active" : ""}"
            data-formula-level="${escapeAttr(lvl)}"
          >
            ${escapeHtml(lvl)}
          </button>
        `).join("")}
      </div>

      <div class="alchemy-filter-row">
        <span class="alchemy-filter-label">Typ:</span>
        ${FORMULA_TYPE_FILTERS.map((tp) => `
          <button
            type="button"
            class="tag-pill-btn ${selectedFormulaTypes.has(tp) ? "active" : ""}"
            data-formula-type="${escapeAttr(tp)}"
          >
            ${escapeHtml(tp)}
          </button>
        `).join("")}
        ${(selectedFormulaLevels.size > 0 || selectedFormulaTypes.size > 0 || formulaSearchQuery.trim() !== "")
          ? `<button type="button" class="tag-pill-btn" id="clearFormulaFiltersBtn">Wyczyść filtry</button>`
          : ""}
      </div>
    </div>

    <div class="sub" style="margin-bottom:12px;">
      Wyświetlono ${filteredFormulas.length} z ${FORMULAS_CATALOG.length} pozycji.
    </div>

    <div class="alchemy-grid">
      ${renderCatalogCardsHtml(filteredFormulas, "formulas")}
    </div>
  `;

  const searchEl = document.getElementById("formulaSearchInput");
  if (searchEl) {
    searchEl.addEventListener("input", () => {
      formulaSearchQuery = searchEl.value;
      renderCraftTab();
      const refreshedSearchEl = document.getElementById("formulaSearchInput");
      if (refreshedSearchEl) {
        refreshedSearchEl.focus();
        refreshedSearchEl.setSelectionRange(refreshedSearchEl.value.length, refreshedSearchEl.value.length);
      }
    });
  }

  container.querySelectorAll("[data-formula-level]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lvl = btn.dataset.formulaLevel;
      if (selectedFormulaLevels.has(lvl)) selectedFormulaLevels.delete(lvl);
      else selectedFormulaLevels.add(lvl);
      renderCraftTab();
    });
  });

  container.querySelectorAll("[data-formula-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tp = btn.dataset.formulaType;
      if (selectedFormulaTypes.has(tp)) selectedFormulaTypes.delete(tp);
      else selectedFormulaTypes.add(tp);
      renderCraftTab();
    });
  });

  const clearFormulaBtn = document.getElementById("clearFormulaFiltersBtn");
  if (clearFormulaBtn) {
    clearFormulaBtn.addEventListener("click", () => {
      selectedFormulaLevels.clear();
      selectedFormulaTypes.clear();
      formulaSearchQuery = "";
      renderCraftTab();
    });
  }
}
