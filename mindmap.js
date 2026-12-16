function parseMindmapToken(raw) {
  const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return { name: "", isExternalChar: false };

  const extMatch = cleaned.match(/^(.+?)_x$/i);
  if (extMatch) {
    const baseName = extMatch[1].trim();
    const canon = mainCanonicalMap.get(baseName.toLowerCase()) || baseName;
    if (canon) mindmapExternalCharNames.add(canon.toLowerCase());
    return { name: canon, isExternalChar: true };
  }

  const canon = mainCanonicalMap.get(cleaned.toLowerCase()) || cleaned;
  return {
    name: canon,
    isExternalChar: mindmapExternalCharNames.has(canon.toLowerCase())
  };
}

function getMindmapCharKind(label) {
  const low = String(label || "").trim().toLowerCase();
  if (mainCanonicalMap.has(low)) return "main";
  if (mindmapExternalCharNames.has(low)) return "external";
  return "none";
}

function getMindmapNodeColor(label) {
  const kind = getMindmapCharKind(label);
  if (kind === "main") return characterColorMap.get(label.toLowerCase()) || MINDMAP_GRAY_COLOR;
  if (kind === "external") return MINDMAP_EXTERNAL_CHAR_COLOR;
  return MINDMAP_GRAY_COLOR;
}

function splitMindmapTokens(raw) {
  return String(raw || "")
    .split(/[,;]+/)
    .map((s) => parseMindmapToken(s).name)
    .filter(Boolean);
}

function rebuildMindmapExternalSet(rows) {
  mindmapExternalCharNames.clear();
  rows.forEach((r) => {
    String(r.ktoco || "").split(/[,;]+/).forEach((t) => parseMindmapToken(t));
    String(r.wezly || "").split(/[,;]+/).forEach((t) => parseMindmapToken(t));
  });
}

function parseMindmapCsvText(text) {
  const matrix = parseRawCsvMatrix(text);
  if (!matrix || matrix.length < 2) return [];

  const headers = matrix[0].map((h) =>
    String(h || "").trim().toLowerCase().replace(/\s+/g, "")
  );

  const idxKtoco = headers.findIndex((h) => h === "ktoco" || h === "ktocos");
  const idxWezly = headers.findIndex((h) => h === "węzły" || h === "wezly");

  return matrix
    .slice(1)
    .filter((r) => r.some((c) => String(c || "").trim() !== ""))
    .map((cells) => ({
      ktoco: String(cells[idxKtoco >= 0 ? idxKtoco : 0] || "").trim(),
      wezly: String(cells[idxWezly >= 0 ? idxWezly : 1] || "").trim()
    }))
    .filter((r) => r.ktoco !== "");
}

function buildMindmapGraphModel(rows) {
  rebuildMindmapExternalSet(rows);

  const nodesSet = new Set();
  const edges = [];
  const edgeSeen = new Set();
  const adj = new Map();
  const tagOwners = new Map();

  function addAdj(a, b) {
    if (!a || !b || a === b) return;
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a).add(b);
    adj.get(b).add(a);
  }

  function addEdge(from, to, color) {
    if (!from || !to || from === to) return;
    nodesSet.add(from);
    nodesSet.add(to);
    addAdj(from, to);

    const key = [from, to].sort().join("--");
    if (edgeSeen.has(key)) return;
    edgeSeen.add(key);

    edges.push({
      id: `mm_e_${edges.length}`,
      from,
      to,
      baseColor: color,
      arrows: "",
      smooth: false,
      width: 2,
      color: {
        color,
        highlight: "#ffffff",
        hover: "#ffffff"
      }
    });
  }

  rows.forEach((r) => {
    const source = parseMindmapToken(r.ktoco).name;
    const targets = splitMindmapTokens(r.wezly);
    if (!source) return;

    nodesSet.add(source);
    const srcKind = getMindmapCharKind(source);
    const edgeCol = srcKind === "main" ? characterColorMap.get(source.toLowerCase()) : MINDMAP_GRAY_COLOR;

    targets.forEach((t) => {
      addEdge(source, t, edgeCol);
      if (!tagOwners.has(t)) tagOwners.set(t, new Set());
      tagOwners.get(t).add(source);
    });
  });

  tagOwners.forEach((ownersSet, sharedNode) => {
    const owners = Array.from(ownersSet);
    if (owners.length >= 2) {
      for (let i = 0; i < owners.length; i++) {
        for (let j = i + 1; j < owners.length; j++) {
          addAdj(owners[i], sharedNode);
          addAdj(sharedNode, owners[j]);
        }
      }
    }
  });

  return {
    nodes: Array.from(nodesSet),
    edges,
    adj,
    tagOwners
  };
}

function computeMindmapClusteredPositions(model) {
  const nodes = model.nodes;
  const n = nodes.length;
  const pos = new Map();

  nodes.forEach((id, idx) => {
    const angle = idx * 2.3999632;
    const r = 45 + Math.sqrt(idx + 1) * 38;
    pos.set(id, {
      x: r * Math.cos(angle),
      y: r * Math.sin(angle)
    });
  });

  const edgePairs = model.edges.map((e) => ({
    a: e.from,
    b: e.to,
    degA: (model.adj.get(e.from) || new Set()).size,
    degB: (model.adj.get(e.to) || new Set()).size
  }));

  const iterations = 160;
  for (let step = 0; step < iterations; step++) {
    const cool = 1 - step / (iterations * 1.15);
    const forces = new Map(nodes.map((id) => [id, { fx: 0, fy: 0 }]));

    for (let i = 0; i < n; i++) {
      const idA = nodes[i];
      const pA = pos.get(idA);
      for (let j = i + 1; j < n; j++) {
        const idB = nodes[j];
        const pB = pos.get(idB);
        const dx = pA.x - pB.x;
        const dy = pA.y - pB.y;
        const dist = Math.hypot(dx, dy) || 0.1;

        if (dist < 240) {
          const rep = (240 - dist) * 0.16;
          const ux = dx / dist;
          const uy = dy / dist;
          forces.get(idA).fx += ux * rep;
          forces.get(idA).fy += uy * rep;
          forces.get(idB).fx -= ux * rep;
          forces.get(idB).fy -= uy * rep;
        }
      }
    }

    for (const e of edgePairs) {
      const pA = pos.get(e.a);
      const pB = pos.get(e.b);
      const dx = pB.x - pA.x;
      const dy = pB.y - pA.y;
      const dist = Math.hypot(dx, dy) || 0.1;

      const minDeg = Math.min(e.degA, e.degB);
      const idealLen = minDeg <= 1
        ? 72 + Math.min(70, Math.max(e.degA, e.degB) * 8)
        : 95 + Math.min(110, (e.degA + e.degB) * 7);

      const spring = (dist - idealLen) * 0.14;
      const ux = dx / dist;
      const uy = dy / dist;
      forces.get(e.a).fx += ux * spring;
      forces.get(e.a).fy += uy * spring;
      forces.get(e.b).fx -= ux * spring;
      forces.get(e.b).fy -= uy * spring;
    }

    for (const id of nodes) {
      const p = pos.get(id);
      const f = forces.get(id);
      f.fx -= p.x * 0.015;
      f.fy -= p.y * 0.015;

      const maxStep = 28 * cool;
      const mag = Math.hypot(f.fx, f.fy);
      if (mag > maxStep) {
        f.fx = (f.fx / mag) * maxStep;
        f.fy = (f.fy / mag) * maxStep;
      }
      p.x += f.fx;
      p.y += f.fy;
    }
  }

  const rounded = new Map();
  pos.forEach((p, id) => {
    rounded.set(id, { x: Math.round(p.x), y: Math.round(p.y) });
  });
  return rounded;
}

function getAllMindmapSelectableCharacters(model) {
  const list = [];
  const seen = new Set();

  MAIN_CHARACTERS.forEach((c) => {
    seen.add(c.name.toLowerCase());
    list.push({ name: c.name, isExternal: false });
  });

  (model.nodes || []).forEach((n) => {
    const low = n.toLowerCase();
    if (mindmapExternalCharNames.has(low) && !seen.has(low)) {
      seen.add(low);
      list.push({ name: n, isExternal: true });
    }
  });

  return list;
}

function resolveMindmapCharacterQuery(q, allChars) {
  const clean = String(q || "").trim().toLowerCase();
  if (!clean) return null;

  const exact = allChars.find((c) => c.name.toLowerCase() === clean);
  if (exact) return exact;

  const prefix = allChars.find((c) => c.name.toLowerCase().startsWith(clean));
  return prefix || null;
}

function isOrderedSubsequence(shorter, longer) {
  if (shorter.length >= longer.length) return false;
  let i = 0;
  for (let j = 0; j < longer.length && i < shorter.length; j++) {
    if (shorter[i] === longer[j]) i++;
  }
  return i === shorter.length;
}

function findMindmapPaths(model, start, goal) {
  if (!start || !goal || start === goal) return [];
  const rawResults = [];
  const maxDepth = 7;

  function dfs(curr, visited, path) {
    if (curr === goal) {
      rawResults.push([...path]);
      return;
    }
    if (path.length > maxDepth) return;

    for (const nxt of model.adj.get(curr) || []) {
      if (visited.has(nxt)) continue;
      visited.add(nxt);
      path.push(nxt);
      dfs(nxt, visited, path);
      path.pop();
      visited.delete(nxt);
    }
  }

  dfs(start, new Set([start]), [start]);

  if (rawResults.length === 0) return [];

  rawResults.sort((a, b) => {
    if (a.length !== b.length) return a.length - b.length;
    return a.join(" → ").localeCompare(b.join(" → "), "pl");
  });

  const cleanPaths = [];
  for (const cand of rawResults) {
    const isBloatedVersion = cleanPaths.some((shorter) => isOrderedSubsequence(shorter, cand));
    if (!isBloatedVersion) {
      cleanPaths.push(cand);
    }
  }

  return cleanPaths;
}

function applyMindmapPathHighlight() {
  if (!mindmapNodesDS || !mindmapEdgesDS) return;

  const hasPath = Array.isArray(mindmapHighlightedPathNodes) && mindmapHighlightedPathNodes.length >= 2;
  const activeNodeSet = hasPath ? new Set(mindmapHighlightedPathNodes) : null;
  const activeSegmentPairs = new Set();

  if (hasPath) {
    for (let i = 0; i < mindmapHighlightedPathNodes.length - 1; i++) {
      activeSegmentPairs.add([mindmapHighlightedPathNodes[i], mindmapHighlightedPathNodes[i + 1]].sort().join("--"));
    }
  }

  mindmapNodesDS.update(
    mindmapNodesDS.get().map((n) => {
      const baseCol = getMindmapNodeColor(n.id);
      const isInPath = !hasPath || activeNodeSet.has(n.id);
      return {
        id: n.id,
        opacity: isInPath ? 1 : 0.25,
        borderWidth: hasPath && activeNodeSet.has(n.id) ? 3.5 : 2,
        color: {
          background: n.baseBg,
          border: hasPath && activeNodeSet.has(n.id) ? "#ffffff" : baseCol,
          highlight: { background: "#271354", border: "#ffffff" }
        }
      };
    })
  );

  mindmapEdgesDS.update(
    mindmapEdgesDS.get().map((e) => {
      const pairKey = [e.from, e.to].sort().join("--");
      const isSeg = hasPath && activeSegmentPairs.has(pairKey);
      return {
        id: e.id,
        width: isSeg ? 4 : (hasPath ? 1.2 : 2),
        color: {
          color: isSeg ? "#e9d5ff" : (hasPath ? "rgba(124, 115, 150, 0.22)" : e.baseColor),
          highlight: "#ffffff",
          hover: "#ffffff"
        }
      };
    })
  );
}

function renderMindmapMatcher(model) {
  const inputA = document.getElementById("mmSearchA");
  const inputB = document.getElementById("mmSearchB");
  const summaryEl = document.getElementById("mmSummary");
  const pathsEl = document.getElementById("mmPaths");

  if (!inputA || !inputB || !summaryEl || !pathsEl) return;

  if (inputA.value !== mindmapQueryA) inputA.value = mindmapQueryA;
  if (inputB.value !== mindmapQueryB) inputB.value = mindmapQueryB;

  const allChars = getAllMindmapSelectableCharacters(model);
  const charA = resolveMindmapCharacterQuery(mindmapQueryA, allChars);
  const charB = resolveMindmapCharacterQuery(mindmapQueryB, allChars);

  mindmapHighlightedPathNodes = null;
  mindmapActivePathIdx = -1;
  applyMindmapPathHighlight();

  if (!charA || !charB) {
    summaryEl.textContent = "Wpisz imiona dwóch postaci w wyszukiwarkach.";
    pathsEl.innerHTML = "";
    return;
  }

  if (charA.name === charB.name) {
    summaryEl.textContent = `Wybrano tę samą postać (${charA.name}).`;
    pathsEl.innerHTML = "";
    return;
  }

  const paths = findMindmapPaths(model, charA.name, charB.name);
  summaryEl.innerHTML = `<strong>${escapeHtml(charA.name)}</strong> ↔ <strong>${escapeHtml(charB.name)}</strong> • Ścieżki: <strong>${paths.length}</strong>`;

  if (!paths.length) {
    pathsEl.innerHTML = `<div class="sub">Brak połączenia między ${escapeHtml(charA.name)} a ${escapeHtml(charB.name)}.</div>`;
    return;
  }

  pathsEl.innerHTML = paths
    .map((p, idx) => {
      const middles = p.slice(1, -1);
      return `
        <button type="button" class="mindmap-path-card" data-mm-path-idx="${idx}">
          <div class="mindmap-card-head">
            <span class="mindmap-card-title">${escapeHtml(p.join(" → "))}</span>
            <span class="mindmap-badge">${p.length - 1} ${p.length - 1 === 1 ? "krok" : "kroki"}</span>
          </div>
          <p class="mindmap-card-desc">${
            middles.length ? `Po drodze: ${escapeHtml(middles.join(" → "))}` : "Bezpośrednio"
          }</p>
        </button>
      `;
    })
    .join("");

  pathsEl.querySelectorAll("[data-mm-path-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.mmPathIdx);
      if (mindmapActivePathIdx === idx) {
        mindmapActivePathIdx = -1;
        mindmapHighlightedPathNodes = null;
      } else {
        mindmapActivePathIdx = idx;
        mindmapHighlightedPathNodes = paths[idx];
      }

      pathsEl.querySelectorAll("[data-mm-path-idx]").forEach((b, bIdx) => {
        b.classList.toggle("active-path", bIdx === mindmapActivePathIdx);
      });

      applyMindmapPathHighlight();
    });
  });
}

function renderMindmapDetail(model) {
  const el = document.getElementById("mmDetail");
  if (!el) return;

  if (!mindmapSelectedNodeId) {
    el.innerHTML = "Kliknij dowolny węzeł na grafie.";
    return;
  }

  const kind = getMindmapCharKind(mindmapSelectedNodeId);
  const badgeText =
    kind === "main" ? "Nasza postać" : kind === "external" ? "Postać spoza listy" : "Węzeł";

  const outList = mindmapRowsData
    .filter((r) => parseMindmapToken(r.ktoco).name === mindmapSelectedNodeId)
    .flatMap((r) => splitMindmapTokens(r.wezly));

  const inSources = mindmapRowsData
    .filter((r) => splitMindmapTokens(r.wezly).includes(mindmapSelectedNodeId))
    .map((r) => parseMindmapToken(r.ktoco).name);

  const sharedOwners = Array.from(model.tagOwners.get(mindmapSelectedNodeId) || []);

  el.innerHTML = `
    <div class="mindmap-card-head">
      <span class="mindmap-card-title" style="font-size:14px;">${escapeHtml(mindmapSelectedNodeId)}</span>
      <span class="mindmap-badge">${escapeHtml(badgeText)}</span>
    </div>
    <p class="mindmap-card-desc"><strong>Wychodzi do:</strong> ${escapeHtml(outList.join(", ") || "—")}</p>
    <p class="mindmap-card-desc"><strong>Wpisane u:</strong> ${escapeHtml(inSources.join(", ") || "—")}</p>
    ${
      sharedOwners.length >= 2
        ? `<p class="mindmap-card-desc"><strong>Wspólny dla:</strong> ${escapeHtml(sharedOwners.join(", "))}</p>`
        : ""
    }
  `;
}

function buildVisNodesArray(model) {
  const posMap = computeMindmapClusteredPositions(model);
  return model.nodes.map((lbl) => {
    const kind = getMindmapCharKind(lbl);
    const col = getMindmapNodeColor(lbl);
    const bg = "#170a33";
    const fontCol = "#f3e8ff";
    const p = posMap.get(lbl) || { x: 0, y: 0 };

    return {
      id: lbl,
      label: lbl,
      baseBg: bg,
      x: p.x,
      y: p.y,
      shape: "box",
      margin: 9,
      borderWidth: 2,
      color: {
        background: bg,
        border: col,
        highlight: { background: "#271354", border: "#ffffff" }
      },
      font: {
        color: fontCol,
        size: 13,
        bold: kind === "main"
      }
    };
  });
}

function initMindmapGraph() {
  const container = document.getElementById("mindmapGraph");
  if (!container || typeof vis === "undefined") return;

  const model = buildMindmapGraphModel(mindmapRowsData);
  const visNodes = buildVisNodesArray(model);

  if (!mindmapNodesDS || !mindmapEdgesDS) {
    mindmapNodesDS = new vis.DataSet(visNodes);
    mindmapEdgesDS = new vis.DataSet(model.edges);
  } else {
    mindmapNodesDS.clear();
    mindmapEdgesDS.clear();
    mindmapNodesDS.add(visNodes);
    mindmapEdgesDS.add(model.edges);
  }

  if (!mindmapNetwork) {
    mindmapNetwork = new vis.Network(
      container,
      { nodes: mindmapNodesDS, edges: mindmapEdgesDS },
      {
        interaction: { hover: true, dragNodes: true },
        edges: { smooth: { enabled: false } },
        physics: { enabled: false }
      }
    );

    mindmapNetwork.on("click", (params) => {
      if (params.nodes && params.nodes.length) {
        mindmapSelectedNodeId = params.nodes[0];
        renderMindmapDetail(model);
      }
    });
  }

  renderMindmapMatcher(model);
  renderMindmapDetail(model);

  requestAnimationFrame(() => {
    if (mindmapNetwork) {
      mindmapNetwork.redraw();
      mindmapNetwork.fit({ animation: false });
    }
  });
}

function bindMindmapEvents() {
  const searchA = document.getElementById("mmSearchA");
  const searchB = document.getElementById("mmSearchB");
  const clearA = document.getElementById("mmClearA");
  const clearB = document.getElementById("mmClearB");
  const resetBtn = document.getElementById("mmResetBtn");

  if (searchA) {
    searchA.addEventListener("input", (e) => {
      mindmapQueryA = e.target.value;
      renderMindmapMatcher(buildMindmapGraphModel(mindmapRowsData));
    });
  }
  if (searchB) {
    searchB.addEventListener("input", (e) => {
      mindmapQueryB = e.target.value;
      renderMindmapMatcher(buildMindmapGraphModel(mindmapRowsData));
    });
  }
  if (clearA) {
    clearA.addEventListener("click", () => {
      mindmapQueryA = "";
      renderMindmapMatcher(buildMindmapGraphModel(mindmapRowsData));
    });
  }
  if (clearB) {
    clearB.addEventListener("click", () => {
      mindmapQueryB = "";
      renderMindmapMatcher(buildMindmapGraphModel(mindmapRowsData));
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (mindmapNetwork) mindmapNetwork.fit({ animation: true });
    });
  }
}

async function loadMindmapData() {
  const statusEl = document.getElementById("mmStatus");
  if (!MINDMAP_CSV_URL) {
    mindmapRowsData = [...FALLBACK_MINDMAP_ROWS];
    if (statusEl) statusEl.textContent = "Dane przykładowe mapy myśli.";
    return;
  }

  try {
    if (statusEl) statusEl.textContent = "Pobieranie danych mapy myśli z CSV...";
    const res = await fetch(MINDMAP_CSV_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    const parsed = parseMindmapCsvText(csvText);
    if (parsed.length) {
      mindmapRowsData = parsed;
      if (statusEl) statusEl.textContent = `Załadowano ${mindmapRowsData.length} wierszy mapy myśli.`;
    } else if (statusEl) {
      statusEl.textContent = "CSV mapy myśli pusty — używam danych przykładowych.";
    }
  } catch (err) {
    mindmapRowsData = [...FALLBACK_MINDMAP_ROWS];
    if (statusEl) {
      statusEl.textContent = `Nie udało się pobrać CSV (${err.message}) — używam danych przykładowych.`;
    }
  }
}

function renderMindmapTab() {
  if (!mindmapInitialized) {
    mindmapInitialized = true;
    bindMindmapEvents();
    initMindmapGraph();
  } else {
    const model = buildMindmapGraphModel(mindmapRowsData);
    renderMindmapMatcher(model);
    renderMindmapDetail(model);
    if (mindmapNetwork) {
      mindmapNetwork.redraw();
      mindmapNetwork.fit({ animation: false });
    }
  }
}
