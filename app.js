const hoverLabelEl = document.getElementById("hoverLabel");
const cutoffInputEl = document.getElementById("cutoffInput");
const clearCutoffBtnEl = document.getElementById("clearCutoffBtn");
const cutoffOverlayEl = document.getElementById("cutoffOverlay");
const cutoffBadgeEl = document.getElementById("cutoffBadge");
const pastOverlayEl = document.getElementById("pastOverlay");
const timelineBarEl = document.getElementById("timelineBar");
const sheetEditBtnEl = document.getElementById("sheetEditBtn");
const logoPlaceholderEl = document.getElementById("brandLogoPlaceholder");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}

function normalizeLookupName(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function lightenHex(hex, amount = 0.55) {
  const clean = String(hex || "").replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#e9d5ff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mix = (c) => Math.min(255, Math.round(c + (255 - c) * amount));
  return `#${[mix(r), mix(g), mix(b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function getPartnerColor(name, fallbackIdx) {
  const known = characterColorMap.get(String(name || "").toLowerCase());
  if (known) return known;
  const palette = ["#c084fc", "#f472b6", "#67e8f9", "#fde047", "#fdba74"];
  return palette[fallbackIdx % palette.length];
}

function getSceneAccentColor(scene) {
  if (scene.postacie && scene.postacie.length > 0) {
    const found = MAIN_CHARACTERS.find((c) => c.name === scene.postacie[0]);
    if (found) return found.color;
  }
  return "#a78bfa";
}

function getTrackX(trackIndex, trackSpacing) {
  return 34 + trackIndex * trackSpacing;
}

function getSceneUniqueKey(scene) {
  return `${scene.kolejnoscLabel}__${scene.tytul}`;
}

function createSparkPath(cx, cy, armX, armY, waist) {
  const topX = cx, topY = cy - armY;
  const rightX = cx + armX, rightY = cy;
  const botX = cx, botY = cy + armY;
  const leftX = cx - armX, leftY = cy;

  const cTR_x = cx + waist, cTR_y = cy - waist;
  const cBR_x = cx + waist, cBR_y = cy + waist;
  const cBL_x = cx - waist, cBL_y = cy + waist;
  const cTL_x = cx - waist, cTL_y = cy - waist;

  return [
    `M ${topX} ${topY}`,
    `Q ${cTR_x} ${cTR_y} ${rightX} ${rightY}`,
    `Q ${cBR_x} ${cBR_y} ${botX} ${botY}`,
    `Q ${cBL_x} ${cBL_y} ${leftX} ${leftY}`,
    `Q ${cTL_x} ${cTL_y} ${topX} ${topY}`,
    `Z`
  ].join(" ");
}

function createColorSparkBadge(color, size = 12) {
  const neon = lightenHex(color, 0.55);
  const half = size / 2;
  const arm = size * 0.46;
  const waist = size * 0.14;
  const d = createSparkPath(half, half, arm, arm, waist);
  return `
    <span class="spark-badge-icon" aria-hidden="true">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <path d="${d}" fill="${neon}" stroke="${color}" stroke-width="1.1" />
      </svg>
    </span>
  `;
}

function createSparkBridgePath(x1, x2, cy, edgeHalfH, midHalfH) {
  const midX = (x1 + x2) / 2;
  const top1 = cy - edgeHalfH;
  const bot1 = cy + edgeHalfH;
  const midTop = cy - midHalfH;
  const midBot = cy + midHalfH;

  return [
    `M ${x1} ${top1}`,
    `C ${x1 + (midX - x1) * 0.45} ${top1}, ${midX - (midX - x1) * 0.45} ${midTop}, ${midX} ${midTop}`,
    `C ${midX + (x2 - midX) * 0.45} ${midTop}, ${x2 - (x2 - midX) * 0.45} ${top1}, ${x2} ${top1}`,
    `L ${x2} ${bot1}`,
    `C ${x2 - (x2 - midX) * 0.45} ${bot1}, ${midX + (x2 - midX) * 0.45} ${midBot}, ${midX} ${midBot}`,
    `C ${midX - (midX - x1) * 0.45} ${midBot}, ${x1 + (midX - x1) * 0.45} ${bot1}, ${x1} ${bot1}`,
    `Z`
  ].join(" ");
}

function createSmallSparkSvg(color) {
  const neon = lightenHex(color, 0.55);
  const d = createSparkPath(7, 7, 6.2, 6.2, 1.2);
  return `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="${d}" fill="${neon}" stroke="${color}" stroke-width="1.1" /></svg>`;
}

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function createNeonGlowFilter(defs, filterId, glowColor) {
  const filter = createSvgEl("filter", {
    id: filterId,
    x: "-45%",
    y: "-45%",
    width: "190%",
    height: "190%"
  });
  const blur = createSvgEl("feGaussianBlur", {
    in: "SourceGraphic",
    stdDeviation: "3.2",
    result: "blur"
  });
  const flood = createSvgEl("feFlood", {
    "flood-color": glowColor,
    "flood-opacity": "0.85",
    result: "color"
  });
  const compositeColor = createSvgEl("feComposite", {
    in: "color",
    in2: "blur",
    operator: "in",
    result: "coloredBlur"
  });
  const merge = createSvgEl("feMerge");
  merge.appendChild(createSvgEl("feMergeNode", { in: "coloredBlur" }));
  merge.appendChild(createSvgEl("feMergeNode", { in: "SourceGraphic" }));

  filter.appendChild(blur);
  filter.appendChild(flood);
  filter.appendChild(compositeColor);
  filter.appendChild(merge);
  defs.appendChild(filter);
}

function normalizeStatus(rawStatus) {
  const val = (rawStatus || "").trim().toLowerCase();
  if (["plan", "zaplanowana", "zaplanowane", "przyszla", "przyszła", "todo", "planned"].includes(val)) {
    return "plan";
  }
  if (["w trakcie", "w_trakcie", "wtrakcie", "aktywna", "aktywne", "trwa", "in progress", "in_progress"].includes(val)) {
    return "w trakcie";
  }
  return "zakończona";
}

function splitNames(raw) {
  if (!raw) return [];
  return raw.split(/[,;/]+/).map((s) => s.trim()).filter(Boolean);
}

function parseRankValue(rawRank) {
  const rawStr = String(rawRank ?? "").trim();
  const cleaned = rawStr.replace(",", ".");
  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/);

  if (match) {
    const base = Number(match[1]);
    const suffix = match[2].toLowerCase();
    const letterIdx = Math.max(0, suffix.charCodeAt(0) - "a".charCodeAt(0));
    return {
      sortValue: Number.isFinite(base) ? base + (letterIdx + 1) * 0.01 : 0,
      baseValue: Number.isFinite(base) ? base : 0,
      label: rawStr,
      hasLetterGroup: true
    };
  }

  const num = Number(cleaned);
  const safeNum = Number.isFinite(num) ? num : 0;
  return {
    sortValue: safeNum,
    baseValue: safeNum,
    label: rawStr || String(safeNum),
    hasLetterGroup: false
  };
}

function parseSceneRow(rowObj) {
  const rankInfo = parseRankValue(rowObj.kolejnosc);
  const rawChars = [...splitNames(rowObj.postacie), ...splitNames(rowObj.uczestnicy)];
  const explicitGuests = splitNames(rowObj.goscie || rowObj.inne || rowObj.poboczne);

  const mainSet = new Set();
  const guestSet = new Set(explicitGuests);

  for (const person of rawChars) {
    const canonical = mainCanonicalMap.get(person.toLowerCase());
    if (canonical) mainSet.add(canonical);
    else guestSet.add(person);
  }

  return {
    kolejnosc: rankInfo.sortValue,
    baseKolejnosc: rankInfo.baseValue,
    kolejnoscLabel: rankInfo.label,
    hasLetterGroup: rankInfo.hasLetterGroup,
    postacie: Array.from(mainSet),
    goscie: Array.from(guestSet),
    tytul: (rowObj.tytul || rowObj.nazwa || "Bez tytułu").trim(),
    status: normalizeStatus(rowObj.status || rowObj.typ),
    opis: (rowObj.opis || "").trim(),
    link: (rowObj.link || rowObj.url || "").trim()
  };
}

function parseNoteRow(rowObj) {
  const mergedTags = [
    ...splitNames(rowObj.tagi),
    ...splitNames(rowObj.tag),
    ...splitNames(rowObj.kategoria),
    ...splitNames(rowObj.postacie),
    ...splitNames(rowObj.uczestnicy)
  ];
  const uniqueTags = Array.from(new Set(mergedTags.map((t) => {
    const cap = mainCanonicalMap.get(t.toLowerCase());
    return cap || t;
  })));

  return {
    tytul: (rowObj.tytul || rowObj.nazwa || "Bez tytułu").trim(),
    tagi: uniqueTags,
    opis: (rowObj.opis || rowObj.tresc || "").trim()
  };
}

function parseRawCsvMatrix(text) {
  const rows = [];
  let current = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') { field += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { field += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ",") { current.push(field); field = ""; }
      else if (ch === "\r" && next === "\n") { current.push(field); rows.push(current); current = []; field = ""; i++; }
      else if (ch === "\n" || ch === "\r") { current.push(field); rows.push(current); current = []; field = ""; }
      else { field += ch; }
    }
  }
  if (field.length > 0 || current.length > 0) { current.push(field); rows.push(current); }
  return rows;
}

function parseCSV(text) {
  const rows = parseRawCsvMatrix(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows
    .slice(1)
    .filter((r) => r.some((cell) => cell.trim() !== ""))
    .map((r) => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = r[idx] ?? ""; });
      return obj;
    });
}

function normalizeLoreCategory(rawCat) {
  const clean = String(rawCat || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  if (clean.startsWith("moc")) return "moce";
  if (clean.startsWith("umiejetn")) return "umiejetnosci";
  return "";
}

function applyLoreRowsToData(rows) {
  const merged = {};
  MAIN_CHARACTERS.forEach((c) => {
    const fallback = CHARACTER_LORE_DATA[c.name] || { moce: [], umiejetnosci: [] };
    merged[c.name] = {
      moce: [...(fallback.moce || [])],
      umiejetnosci: [...(fallback.umiejetnosci || [])]
    };
  });

  const sheetsByChar = new Map();

  rows.forEach((r) => {
    const rawChar = (r.postac || r.postacie || r.imie || "").trim();
    const charName = mainCanonicalMap.get(rawChar.toLowerCase()) || rawChar;
    const bucket = normalizeLoreCategory(r.kategoria || r.typ || r.rodzaj);
    const name = (r.nazwa || r.tytul || "").trim();
    const tag = (r.tag || r.tagi || "").trim();
    const duration = (r["czas trwania"] || r.czastrwania || r.czas_trwania || r.trwanie || "").trim();
    const cooldown = (r["czas odpoczynku"] || r.czasodpoczynku || r.czas_odpoczynku || r.odpoczynek || "").trim();
    const desc = (r.opis || r.tresc || "").trim();

    if (!charName || !bucket || !name) return;

    if (!sheetsByChar.has(charName)) {
      sheetsByChar.set(charName, { moce: [], umiejetnosci: [] });
    }

    if (bucket === "moce") {
      sheetsByChar.get(charName).moce.push({ name, tag, duration, cooldown, desc });
    } else {
      sheetsByChar.get(charName).umiejetnosci.push({ name, tag, desc });
    }
  });

  sheetsByChar.forEach((data, charName) => {
    merged[charName] = {
      moce: data.moce.length ? data.moce : (merged[charName]?.moce || []),
      umiejetnosci: data.umiejetnosci.length ? data.umiejetnosci : (merged[charName]?.umiejetnosci || [])
    };
  });

  Object.keys(merged).forEach((k) => {
    CHARACTER_LORE_DATA[k] = merged[k];
  });
}

async function loadCharacterLoreData() {
  if (!CHARACTER_LORE_CSV_URL) return;
  try {
    const res = await fetch(CHARACTER_LORE_CSV_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const rows = parseCSV(text);
    if (rows.length > 0) {
      applyLoreRowsToData(rows);
    }
  } catch (err) {
    console.warn("Nie udało się pobrać mocy i umiejętności z arkusza:", err);
  }
}

async function loadGithubSvgLogo() {
  const logoBox = document.getElementById("brandLogoPlaceholder");
  if (!logoBox || !GITHUB_SVG_LOGO_URL || GITHUB_SVG_LOGO_URL.includes("TWOJE_REPO")) {
    return;
  }

  try {
    const res = await fetch(GITHUB_SVG_LOGO_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const svgText = await res.text();
    if (!svgText.includes("<svg")) {
      throw new Error("Plik nie zawiera poprawnego znacznika <svg>");
    }

    logoBox.innerHTML = svgText.trim();
    logoBox.classList.add("has-svg");
    logoBox.removeAttribute("title");
  } catch (err) {
    console.warn("Nie udało się pobrać logo SVG z GitHuba:", err);
  }
}

function setView(viewName) {
  activeView = viewName;
  document.querySelectorAll(".nav-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.view === viewName);
  });
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  timelineBarEl.style.display = viewName === "timeline" ? "flex" : "none";

  renderAll();
}

function openSceneInTimeline(scene) {
  activeFilter = "ALL";
  selectedSceneKey = getSceneUniqueKey(scene);
  setView("timeline");
  renderDetail(scene);

  requestAnimationFrame(() => {
    const targetRow = Array.from(document.querySelectorAll(".scene-row"))
      .find((r) => Number(r.dataset.baseKolejnosc) === Number(scene.baseKolejnosc));
    if (targetRow) {
      targetRow.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

function openNoteInTab(targetView, noteIndex) {
  activeFilter = "ALL";
  if (targetView === "wishlist") activeWishlistTag = "ALL";
  if (targetView === "ideas") activeIdeaTag = "ALL";
  highlightedNoteKey = `${targetView}-${noteIndex}`;
  setView(targetView);

  requestAnimationFrame(() => {
    const targetCard = document.querySelector(`[data-note-key="${highlightedNoteKey}"]`);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
      targetCard.classList.add("highlight-flash");
      setTimeout(() => {
        targetCard.classList.remove("highlight-flash");
      }, 2200);
    }
  });
}

function openCustomNoteById(noteId) {
  activeFilter = "ALL";
  selectedCustomNoteId = noteId;
  setView("notes");
}

function renderFilters() {
  const container = document.getElementById("filterControls");
  container.innerHTML = "";

  if (
    activeView === "home" ||
    activeView === "characters" ||
    activeView === "relations" ||
    activeView === "craft" ||
    activeView === "notes" ||
    activeView === "mindmap"
  ) {
    return;
  }

  const allBtn = document.createElement("button");
  allBtn.className = `filter-btn ${activeFilter === "ALL" ? "active" : ""}`;
  allBtn.textContent = "Wszyscy";
  allBtn.onclick = () => { activeFilter = "ALL"; renderAll(); };
  container.appendChild(allBtn);

  MAIN_CHARACTERS.forEach((char) => {
    const btn = document.createElement("button");
    btn.className = `filter-btn ${activeFilter === char.name ? "active" : ""}`;
    btn.innerHTML = `${createColorSparkBadge(char.color, 12)}${escapeHtml(char.name)}`;
    btn.onclick = () => {
      activeFilter = activeFilter === char.name ? "ALL" : char.name;
      renderAll();
    };
    container.appendChild(btn);
  });
}

function renderAll() {
  renderFilters();
  if (activeView === "home") renderHome();
  if (activeView === "timeline") renderTimeline();
  if (activeView === "characters") renderCharactersStats();
  if (activeView === "wishlist") {
    renderTagBar("wishlistTagBar", WISHLIST_BASE_TAGS, activeWishlistTag, (tag) => {
      activeWishlistTag = tag;
      renderAll();
    });
    renderTaggedNotes("wishlistGrid", "wishlist", wishlistData, activeWishlistTag);
  }
  if (activeView === "ideas") {
    renderTagBar("ideasTagBar", IDEAS_BASE_TAGS, activeIdeaTag, (tag) => {
      activeIdeaTag = tag;
      renderAll();
    });
    renderTaggedNotes("ideasGrid", "ideas", ideasData, activeIdeaTag);
  }
  if (activeView === "relations") {
    if (!relationsInitialized) {
      relationsInitialized = true;
      generujSiec();
    } else if (relationsNetwork) {
      relationsNetwork.redraw();
      relationsNetwork.fit({ animation: false });
    }
  }
  if (activeView === "craft") {
    renderCraftTab();
  }
  if (activeView === "notes") {
    renderCustomNotes();
  }
  if (activeView === "mindmap") {
    renderMindmapTab();
  }
}

async function loadOptionalNotes(url, fallbackData, statusId, label) {
  const statusEl = document.getElementById(statusId);
  if (!url) {
    statusEl.textContent = `Tryb lokalny (${label}). Możesz edytować wpisy w kodzie lub podpiąć osobny link CSV.`;
    return [...fallbackData];
  }
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const rows = parseCSV(text).map(parseNoteRow);
    statusEl.textContent = `Załadowano ${rows.length} pozycji z arkusza.`;
    return rows;
  } catch (err) {
    statusEl.textContent = `Nie udało się pobrać arkusza (${err.message}). Wyświetlam wpisy lokalne.`;
    return [...fallbackData];
  }
}

async function loadCraftData() {
  const statusEl = document.getElementById("craftStatus");
  if (!CRAFT_CSV_URL) {
    statusEl.textContent = "Wyświetlam zapisane dane rzemiosła.";
    return;
  }
  try {
    const res = await fetch(CRAFT_CSV_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const parsed = parseCraftSheetCsv(text);
    if (parsed) {
      craftState = parsed;
      statusEl.textContent = `Załadowano ${parsed.crafters.length} rzemieślników oraz ${parsed.ownedEntries.length} wpisów z arkusza.`;
    } else {
      statusEl.textContent = "Wyświetlam dane rzemiosła (sprawdź publikację CSV zakładki Rzemioslo).";
    }
  } catch (err) {
    statusEl.textContent = "Wyświetlam dane rzemiosła (opublikuj zakładkę Rzemioslo jako CSV, aby zaciągać zmiany na żywo).";
  }
}

function bindGlobalEvents() {
  if (sheetEditBtnEl && GOOGLE_SHEET_EDIT_URL) {
    sheetEditBtnEl.href = GOOGLE_SHEET_EDIT_URL;
  }

  if (logoPlaceholderEl) {
    logoPlaceholderEl.addEventListener("click", () => setView("home"));
    logoPlaceholderEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setView("home");
      }
    });
  }

  cutoffInputEl.value = cutoffValue !== null ? String(cutoffValue) : "";

  cutoffInputEl.addEventListener("input", () => {
    const txt = cutoffInputEl.value.trim();
    if (txt === "") {
      cutoffValue = null;
    } else {
      const num = Number(txt.replace(",", "."));
      cutoffValue = Number.isFinite(num) ? num : null;
    }
    positionThresholdLines();
  });

  clearCutoffBtnEl.addEventListener("click", () => {
    cutoffValue = null;
    cutoffInputEl.value = "";
    positionThresholdLines();
  });

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  document.querySelectorAll(".craft-subtab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCraftSubtab = btn.dataset.craftSubtab;
      document.querySelectorAll(".craft-subtab").forEach((t) => {
        t.classList.toggle("active", t.dataset.craftSubtab === activeCraftSubtab);
      });
      renderCraftTab();
    });
  });

  const refreshNotesBtn = document.getElementById("refreshCustomNotesBtn");
  if (refreshNotesBtn) {
    refreshNotesBtn.onclick = async () => {
      await loadCustomNotesData();
      renderCustomNotes();
    };
  }

  const docNotesEditBtn = document.getElementById("docNotesEditBtn");
  if (docNotesEditBtn) {
    let editHref = DOC_NOTES_EDIT_URL;
    if ((!editHref || editHref.includes("TWOJE_ID_DOKUMENTU")) && DOC_NOTES_TXT_URL) {
      const idMatch = DOC_NOTES_TXT_URL.match(/\/document\/d\/([^/]+)/);
      if (idMatch) {
        editHref = `https://docs.google.com/document/d/${idMatch[1]}/edit`;
      }
    }
    if (editHref && !editHref.includes("TWOJE_ID_DOKUMENTU")) {
      docNotesEditBtn.href = editHref;
    } else {
      docNotesEditBtn.style.display = "none";
    }
  }
}

async function init() {
  bindGlobalEvents();
  await loadGithubSvgLogo();

  const statusEl = document.getElementById("dataStatus");

  if (!SHEET_CSV_URL) {
    scenesData = [...SAMPLE_SCENES];
    statusEl.textContent = "Tryb podglądu (dane przykładowe).";
  } else {
    try {
      statusEl.textContent = "Pobieranie danych z arkusza...";
      const res = await fetch(SHEET_CSV_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const csvText = await res.text();
      const parsedRows = parseCSV(csvText);
      scenesData = parsedRows.map(parseSceneRow);
      statusEl.textContent = `Załadowano ${scenesData.length} scen z arkusza.`;
    } catch (err) {
      scenesData = [...SAMPLE_SCENES];
      statusEl.textContent = `Nie udało się pobrać arkusza (${err.message}). Wyświetlam dane przykładowe.`;
    }
  }

  wishlistData = await loadOptionalNotes(WISHLIST_CSV_URL, SAMPLE_WISHLIST, "wishlistStatus", "Lista życzeń");
  ideasData = await loadOptionalNotes(IDEAS_CSV_URL, SAMPLE_IDEAS, "ideasStatus", "Pomysły na fabuły");
  await loadCraftData();
  await loadCharacterLoreData();
  await loadCustomNotesData();
  await loadMindmapData();

  renderAll();
}

init();
