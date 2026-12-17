let mindmapFocusPairOnly = false;
let mindmapHideLeaves = false;
let mindmapSkipOtherChars = false;
let mindmapSkipQuery = "";

const MAX_RAW_PATHS = 120;
const MAX_PATH_DEPTH = 7;

// Mapa: znormalizowane id -> { id, label, kind }
// kind: "main" | "external" | "npc" | "tier1" | "tier2" | "plain"
const mindmapNodeMetaMap = new Map();

function normalizeNodeId(raw) {
  return String(raw || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function classifyNode(rawName, rawTier) {
  const cleaned = String(rawName || "").trim().replace(/\s+/g, " ");
  const tier = String(rawTier || "").trim().toUpperCase();
  const id = normalizeNodeId(cleaned);
  if (!id) return { id: "", label: "", kind: "plain" };

  const mainCanon = mainCanonicalMap.get(id);
  if (mainCanon && (!tier || tier === "M")) {
    return { id, label: mainCanon, kind: "main" };
  }
  if (tier === "X") {
    return { id, label: cleaned, kind: "external" };
  }
  if (tier === "N") {
    return { id, label: cleaned, kind: "npc" };
  }
  if (tier === "1") {
    return { id, label: cleaned, kind: "tier1" };
  }
  if (tier === "2") {
    return { id, label: cleaned, kind: "tier2" };
  }
  if (mainCanon) {
    return { id, label: mainCanon, kind: "main" };
  }
  return { id, label: cleaned, kind: "plain" };
}

function ensureNodeRegistered(rawName, explicitTier = null) {
  const cleaned = String(rawName || "").trim().replace(/\s+/g, " ");
  const id = normalizeNodeId(cleaned);
  if (!id) return { id: "", label: "", kind: "plain" };

  if (explicitTier !== null) {
    const meta = classifyNode(cleaned, explicitTier);
    mindmapNodeMetaMap.set(id, meta);
    if (meta.kind === "external") {
      mindmapExternalCharNames.add(id);
    }
    return meta;
  }

  if (mindmapNodeMetaMap.has(id)) {
    return mindmapNodeMetaMap.get(id);
  }

  const meta = classifyNode(cleaned, "");
  mindmapNodeMetaMap.set(id, meta);
  return meta;
}

function getMindmapNodeMeta(nodeId) {
  const id = normalizeNodeId(nodeId);
  if (mindmapNodeMetaMap.has(id)) return mindmapNodeMetaMap.get(id);
  return ensureNodeRegistered(nodeId);
}

function getMindmapCharKind(nodeId) {
  return getMindmapNodeMeta(nodeId).kind;
}

function isMindmapCharacterNode(nodeId) {
  const k = getMindmapCharKind(nodeId);
  return k === "main" || k === "external";
}

function getMindmapNodeLabel(nodeId) {
  return getMindmapNodeMeta(nodeId).label;
}

function getMindmapNodeColor(nodeId) {
  const meta = getMindmapNodeMeta(nodeId);
  if (meta.kind === "main") {
    return characterColorMap.get(meta.label.toLowerCase()) || MINDMAP_GRAY_COLOR;
  }
  if (meta.kind === "external") {
    return MINDMAP_EXTERNAL_CHAR_COLOR;
  }
  if (meta.kind === "npc") {
    return "#f59e0b";
  }
  if (meta.kind === "tier1") {
    return "#c084fc";
  }
  if (meta.kind === "tier2") {
    return "#93c5fd";
  }
  return MINDMAP_GRAY_COLOR;
}

function splitMindmapTokens(raw) {
  return String(raw || "")
    .split(/[,;]+/)
    .map((s) => ensureNodeRegistered(s).id)
    .filter(Boolean);
}

function rebuildMindmapMetadata(rows) {
  mindmapExternalCharNames.clear();
  mindmapNodeMetaMap.clear();

  MAIN_CHARACTERS.forEach((c) => {
    const id = normalizeNodeId(c.name);
    mindmapNodeMetaMap.set(id, { id, label: c.name, kind: "main" });
  });

  rows.forEach((r) => {
    if (!r.ktoco) return;
    ensureNodeRegistered(r.ktoco, r.tier ?? "");
  });

  rows.forEach((r) => {
    String(r.wezly || "")
      .split(/[,;]+/)
      .forEach((raw) => {
        if (String(raw || "").trim()) ensureNodeRegistered(raw);
      });
  });
}

function parseMindmapCsvText(text) {
  const matrix = parseRawCsvMatrix(text);
  if (!matrix || matrix.length < 2) return [];

  const headers = matrix[0].map((h) =>
    String(h || "").trim().toLowerCase().replace(/\s+/g, "")
  );

  const idxTier = headers.findIndex((h) => h === "tier" || h === "poziom");
  const idxKtoco = headers.findIndex((h) => h === "ktoco" || h === "ktocos");
  const idxWezly = headers.findIndex((h) => h === "węzły" || h === "wezly");

  const resolvedTierIdx = idxTier >= 0 ? idxTier : (idxKtoco === 1 ? 0 : -1);
  const resolvedKtocoIdx = idxKtoco >= 0 ? idxKtoco : (resolvedTierIdx === 0 ? 1 : 0);
  const resolvedWezlyIdx = idxWezly >= 0 ? idxWezly : resolvedKtocoIdx + 1;

  return matrix
    .slice(1)
    .filter((r) => r.some((c) => String(c || "").trim() !== ""))
    .map((cells) => ({
      tier: resolvedTierIdx >= 0 ? String(cells[resolvedTierIdx] || "").trim() : "",
      ktoco: String(cells[resolvedKtocoIdx] || "").trim(),
      wezly: String(cells[resolvedWezlyIdx] || "").trim()
    }))
    .filter((r) => r.ktoco !== "");
}

function buildMindmapGraphModel(rows) {
  rebuildMindmapMetadata(rows);

  const nodesSet = new Set();
  const edges = [];
  const edgeSeen = new Set();
  const adj = new Map();
  const tagOwners = new Map();
  const tier1Children = new Map();

  function addAdj(a, b) {
    if (!a || !b || a === b) return;
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a).add(b);
    adj.get(b).add(a);
  }

  function registerTier1Relation(aId, bId) {
    const metaA = getMindmapNodeMeta(aId);
    const metaB = getMindmapNodeMeta(bId);

    if (
      metaA.kind === "tier1" &&
      metaB.kind !== "main" &&
      metaB.kind !== "external" &&
      metaB.kind !== "tier1"
    ) {
      if (!tier1Children.has(metaA.id)) tier1Children.set(metaA.id, new Set());
      tier1Children.get(metaA.id).add(metaB.id);
    }
    if (
      metaB.kind === "tier1" &&
      metaA.kind !== "main" &&
      metaA.kind !== "external" &&
      metaA.kind !== "tier1"
    ) {
      if (!tier1Children.has(metaB.id)) tier1Children.set(metaB.id, new Set());
      tier1Children.get(metaB.id).add(metaA.id);
    }
  }

  function addEdge(fromId, toId, color) {
    if (!fromId || !toId || fromId === toId) return;
    nodesSet.add(fromId);
    nodesSet.add(toId);
    addAdj(fromId, toId);
    registerTier1Relation(fromId, toId);

    const key = [fromId, toId].sort().join("--");
    if (edgeSeen.has(key)) return;
    edgeSeen.add(key);

    edges.push({
      id: `mm_e_${edges.length}`,
      from: fromId,
      to: toId,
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
    const sourceId = ensureNodeRegistered(r.ktoco, r.tier ?? "").id;
    const targetIds = splitMindmapTokens(r.wezly);
    if (!sourceId) return;

    nodesSet.add(sourceId);
    const srcMeta = getMindmapNodeMeta(sourceId);
    const edgeCol =
      srcMeta.kind === "main"
        ? characterColorMap.get(srcMeta.label.toLowerCase()) || MINDMAP_GRAY_COLOR
        : MINDMAP_GRAY_COLOR;

    targetIds.forEach((tId) => {
      addEdge(sourceId, tId, edgeCol);
      if (!tagOwners.has(tId)) tagOwners.set(tId, new Set());
      tagOwners.get(tId).add(sourceId);
    });
  });

  tagOwners.forEach((ownersSet, sharedNodeId) => {
    const owners = Array.from(ownersSet);
    if (owners.length >= 2) {
      for (let i = 0; i < owners.length; i++) {
        for (let j = i + 1; j < owners.length; j++) {
          addAdj(owners[i], sharedNodeId);
          addAdj(sharedNodeId, owners[j]);
        }
      }
    }
  });

  return {
    nodes: Array.from(nodesSet),
    edges,
    adj,
    tagOwners,
    tier1Children
  };
}

// Układ z lekkim przyciąganiem w obrębie Tier 1 i Tier 2 dla czytelnego klastra tematycznego
function computeMindmapClusteredPositions(nodes, edges, adj) {
  const n = nodes.length;
  const pos = new Map();

  nodes.forEach((id, idx) => {
    const angle = idx * 2.3999632;
    const r = 60 + Math.sqrt(idx + 1) * 48;
    pos.set(id, {
      x: r * Math.cos(angle),
      y: r * Math.sin(angle)
    });
  });

  const clusterPairs = [];
  for (let i = 0; i < n; i++) {
    const metaA = getMindmapNodeMeta(nodes[i]);
    if (metaA.kind !== "tier1" && metaA.kind !== "tier2") continue;
    const neighA = adj.get(nodes[i]) || new Set();
    for (let j = i + 1; j < n; j++) {
      const metaB = getMindmapNodeMeta(nodes[j]);
      if (metaB.kind !== "tier1" && metaB.kind !== "tier2") continue;
      let shared = 0;
      neighA.forEach((x) => {
        if (adj.get(nodes[j])?.has(x)) shared++;
      });
      if (shared > 0) {
        clusterPairs.push({ a: nodes[i], b: nodes[j], weight: shared });
      }
    }
  }

  const edgePairs = edges.map((e) => ({
    a: e.from,
    b: e.to,
    degA: (adj.get(e.from) || new Set()).size,
    degB: (adj.get(e.to) || new Set()).size
  }));

  const iterations = 180;
  for (let step = 0; step < iterations; step++) {
    const cool = 1 - step / (iterations * 1.12);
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

        if (dist < 270) {
          const rep = (270 - dist) * 0.19;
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
      if (!pA || !pB) continue;
      const dx = pB.x - pA.x;
      const dy = pB.y - pA.y;
      const dist = Math.hypot(dx, dy) || 0.1;

      const minDeg = Math.min(e.degA, e.degB);
      const idealLen = minDeg <= 1
        ? 78 + Math.min(70, Math.max(e.degA, e.degB) * 8)
        : 108 + Math.min(120, (e.degA + e.degB) * 7);

      const spring = (dist - idealLen) * 0.14;
      const ux = dx / dist;
      const uy = dy / dist;
      forces.get(e.a).fx += ux * spring;
      forces.get(e.a).fy += uy * spring;
      forces.get(e.b).fx -= ux * spring;
      forces.get(e.b).fy -= uy * spring;
    }

    for (const cp of clusterPairs) {
      const pA = pos.get(cp.a);
      const pB = pos.get(cp.b);
      if (!pA || !pB) continue;
      const dx = pB.x - pA.x;
      const dy = pB.y - pA.y;
      const dist = Math.hypot(dx, dy) || 0.1;
      const pull = Math.min(0.08, 0.025 * cp.weight);
      forces.get(cp.a).fx += dx * pull;
      forces.get(cp.a).fy += dy * pull;
      forces.get(cp.b).fx -= dx * pull;
      forces.get(cp.b).fy -= dy * pull;
    }

    for (const id of nodes) {
      const p = pos.get(id);
      const f = forces.get(id);
      f.fx -= p.x * 0.014;
      f.fy -= p.y * 0.014;

      const maxStep = 30 * cool;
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
    const id = normalizeNodeId(c.name);
    seen.add(id);
    list.push({ id, name: c.name, isExternal: false });
  });

  (model.nodes || []).forEach((nodeId) => {
    const meta = getMindmapNodeMeta(nodeId);
    if ((meta.kind === "external" || meta.kind === "npc") && !seen.has(meta.id)) {
      seen.add(meta.id);
      list.push({ id: meta.id, name: meta.label, isExternal: true });
    }
  });

  return list;
}

function resolveMindmapCharacterQuery(q, allChars) {
  const clean = String(q || "").trim().toLowerCase();
  if (!clean) return null;

  const exact = allChars.find((c) => c.name.toLowerCase() === clean || c.id === clean);
  if (exact) return exact;

  const prefix = allChars.find((c) => c.name.toLowerCase().startsWith(clean));
  return prefix || null;
}

// Obsługa wielu wykluczonych węzłów/postaci oddzielonych przecinkiem lub średnikiem
function resolveSkippedNodeIds(skipText, model) {
  const terms = String(skipText || "")
    .split(/[,;]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const skippedIds = new Set();
  if (!terms.length) return skippedIds;

  (model.nodes || []).forEach((nodeId) => {
    const meta = getMindmapNodeMeta(nodeId);
    const lowId = nodeId.toLowerCase();
    const lowLabel = meta.label.toLowerCase();
    if (terms.some((t) => lowId === t || lowLabel === t || lowLabel.startsWith(t))) {
      skippedIds.add(nodeId);
    }
  });

  return skippedIds;
}

function isTier1SubnodeSideJump(model, prevId, currId, nextId, goalId) {
  if (!prevId || !currId || !nextId) return false;
  if (getMindmapCharKind(currId) !== "tier1") return false;

  if (nextId === goalId || isMindmapCharacterNode(prevId) || isMindmapCharacterNode(nextId)) {
    return false;
  }

  const subnodes = model.tier1Children?.get(currId);
  if (!subnodes || subnodes.size === 0) return false;

  return subnodes.has(prevId) && subnodes.has(nextId) && prevId !== nextId;
}

function formatPathLabels(pathIds) {
  return pathIds.map((id) => getMindmapNodeLabel(id)).join(" → ");
}

function findMindmapPaths(model, startId, goalId, skippedIds = new Set()) {
  if (!startId || !goalId || startId === goalId) return [];
  if (skippedIds.has(startId) || skippedIds.has(goalId)) return [];

  const results = [];

  function dfs(curr, visited, path) {
    if (results.length >= MAX_RAW_PATHS) return;
    if (curr === goalId) {
      results.push([...path]);
      return;
    }
    if (path.length > MAX_PATH_DEPTH) return;

    const prevId = path.length >= 2 ? path[path.length - 2] : null;

    for (const nxt of model.adj.get(curr) || []) {
      if (results.length >= MAX_RAW_PATHS) return;
      if (visited.has(nxt)) continue;
      if (skippedIds.has(nxt)) continue;
      if (mindmapSkipOtherChars && nxt !== goalId && isMindmapCharacterNode(nxt)) {
        continue;
      }
      if (isTier1SubnodeSideJump(model, prevId, curr, nxt, goalId)) {
        continue;
      }
      visited.add(nxt);
      path.push(nxt);
      dfs(nxt, visited, path);
      path.pop();
      visited.delete(nxt);
    }
  }

  dfs(startId, new Set([startId]), [startId]);

  results.sort((a, b) => {
    if (a.length !== b.length) return a.length - b.length;
    return formatPathLabels(a).localeCompare(formatPathLabels(b), "pl");
  });

  return results;
}

function getFilteredGraphElements(model) {
  const allChars = getAllMindmapSelectableCharacters(model);
  const charA = resolveMindmapCharacterQuery(mindmapQueryA, allChars);
  const charB = resolveMindmapCharacterQuery(mindmapQueryB, allChars);
  const skippedIds = resolveSkippedNodeIds(mindmapSkipQuery, model);

  let allowedNodes = new Set(model.nodes);

  if (mindmapFocusPairOnly && charA && charB && charA.id !== charB.id) {
    const paths = findMindmapPaths(model, charA.id, charB.id, skippedIds);
    const pathNodes = new Set([charA.id, charB.id]);
    paths.forEach((p) => p.forEach((nodeId) => pathNodes.add(nodeId)));
    allowedNodes = pathNodes;
  }

  if (mindmapHideLeaves) {
    const keepForced = new Set([charA?.id, charB?.id, mindmapSelectedNodeId].filter(Boolean));
    allowedNodes = new Set(
      Array.from(allowedNodes).filter((id) => {
        if (keepForced.has(id)) return true;
        const deg = (model.adj.get(id) || new Set()).size;
        return deg >= 2;
      })
    );
  }

  const nodes = model.nodes.filter((id) => allowedNodes.has(id));
  const edges = model.edges.filter((e) => allowedNodes.has(e.from) && allowedNodes.has(e.to));

  return { nodes, edges };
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
        opacity: isInPath ? 1 : 0.22,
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
          color: isSeg ? "#e9d5ff" : (hasPath ? "rgba(124, 115, 150, 0.2)" : e.baseColor),
          highlight: "#ffffff",
          hover: "#ffffff"
        }
      };
    })
  );
}

function updateMindmapToolbarButtons() {
  const focusBtn = document.getElementById("mmFocusPairBtn");
  const leavesBtn = document.getElementById("mmHideLeavesBtn");
  const skipCharsBtn = document.getElementById("mmSkipCharsBtn");
  const hintEl = document.getElementById("mmGraphHint");

  if (focusBtn) focusBtn.classList.toggle("is-toggled", mindmapFocusPairOnly);
  if (leavesBtn) leavesBtn.classList.toggle("is-toggled", mindmapHideLeaves);
  if (skipCharsBtn) skipCharsBtn.classList.toggle("is-toggled", mindmapSkipOtherChars);

  if (hintEl) {
    const parts = [];
    if (mindmapFocusPairOnly) parts.push("tylko trasy A ↔ B");
    if (mindmapHideLeaves) parts.push("bez luźnych końcówek");
    if (mindmapSkipOtherChars) parts.push("bez innych postaci");
    if (mindmapSkipQuery.trim()) parts.push(`wykluczone: ${mindmapSkipQuery.trim()}`);
    hintEl.textContent = parts.length ? `Filtry: ${parts.join(" • ")}` : "Przeciągaj lub kliknij węzeł";
  }
}

function renderMindmapMatcher(model) {
  const inputA = document.getElementById("mmSearchA");
  const inputB = document.getElementById("mmSearchB");
  const skipInput = document.getElementById("mmSkip");
  const summaryEl = document.getElementById("mmSummary");
  const pathsEl = document.getElementById("mmPaths");

  if (!inputA || !inputB || !summaryEl || !pathsEl) return;

  if (inputA.value !== mindmapQueryA) inputA.value = mindmapQueryA;
  if (inputB.value !== mindmapQueryB) inputB.value = mindmapQueryB;
  if (skipInput && skipInput.value !== mindmapSkipQuery) skipInput.value = mindmapSkipQuery;

  const allChars = getAllMindmapSelectableCharacters(model);
  const charA = resolveMindmapCharacterQuery(mindmapQueryA, allChars);
  const charB = resolveMindmapCharacterQuery(mindmapQueryB, allChars);
  const skippedIds = resolveSkippedNodeIds(mindmapSkipQuery, model);

  mindmapHighlightedPathNodes = null;
  mindmapActivePathIdx = -1;
  applyMindmapPathHighlight();

  if (!charA || !charB) {
    summaryEl.textContent = "Wpisz dwie postacie.";
    pathsEl.innerHTML = "";
    return;
  }

  if (charA.id === charB.id) {
    summaryEl.textContent = `Ta sama postać (${charA.name}).`;
    pathsEl.innerHTML = "";
    return;
  }

  const paths = findMindmapPaths(model, charA.id, charB.id, skippedIds);
  summaryEl.innerHTML = `<strong>${escapeHtml(charA.name)}</strong> ↔ <strong>${escapeHtml(charB.name)}</strong> • <strong>${paths.length}</strong>`;

  if (!paths.length) {
    pathsEl.innerHTML = `<div class="sub">Brak połączenia dla wybranych filtrów.</div>`;
    return;
  }

  pathsEl.innerHTML = paths
    .map((p, idx) => {
      const middles = p.slice(1, -1).map((id) => getMindmapNodeLabel(id));
      return `
        <button type="button" class="mindmap-path-card" data-mm-path-idx="${idx}">
          <div class="mindmap-card-head">
            <span class="mindmap-card-title">${escapeHtml(formatPathLabels(p))}</span>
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

  const meta = getMindmapNodeMeta(mindmapSelectedNodeId);
  const badgeText =
    meta.kind === "main"
      ? "Nasza postać"
      : meta.kind === "external"
        ? "Postać (Tier X)"
        : meta.kind === "npc"
          ? "NPC / nieaktywna (Tier N)"
          : meta.kind === "tier1"
            ? "Tier 1"
            : meta.kind === "tier2"
              ? "Tier 2"
              : "Węzeł";

  const outList = mindmapRowsData
    .filter((r) => ensureNodeRegistered(r.ktoco, r.tier ?? "").id === meta.id)
    .flatMap((r) => splitMindmapTokens(r.wezly))
    .map((id) => getMindmapNodeLabel(id));

  const inSources = mindmapRowsData
    .filter((r) => splitMindmapTokens(r.wezly).includes(meta.id))
    .map((r) => getMindmapNodeLabel(ensureNodeRegistered(r.ktoco, r.tier ?? "").id));

  const sharedOwners = Array.from(model.tagOwners.get(meta.id) || [])
    .map((id) => getMindmapNodeLabel(id));

  el.innerHTML = `
    <div class="mindmap-card-head">
      <span class="mindmap-card-title" style="font-size:14px;">${escapeHtml(meta.label)}</span>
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

function buildVisNodesArray(nodes, edges, adj) {
  const posMap = computeMindmapClusteredPositions(nodes, edges, adj);
  return nodes.map((nodeId) => {
    const meta = getMindmapNodeMeta(nodeId);
    const col = getMindmapNodeColor(nodeId);
    const bg = meta.kind === "tier1" ? "#221049" : meta.kind === "tier2" ? "#151c38" : "#170a33";
    const fontCol = "#f3e8ff";
    const p = posMap.get(nodeId) || { x: 0, y: 0 };

    return {
      id: nodeId,
      label: meta.label,
      baseBg: bg,
      x: p.x,
      y: p.y,
      shape: "box",
      margin: meta.kind === "plain" ? 7 : 9,
      borderWidth: meta.kind === "tier1" ? 2.6 : meta.kind === "tier2" ? 2.2 : 2,
      color: {
        background: bg,
        border: col,
        highlight: { background: "#271354", border: "#ffffff" }
      },
      font: {
        color: fontCol,
        size: meta.kind === "plain" ? 12 : 13,
        bold: meta.kind === "main" || meta.kind === "tier1"
      }
    };
  });
}

function attachMindmapButtonListeners() {
  const focusBtn = document.getElementById("mmFocusPairBtn");
  const leavesBtn = document.getElementById("mmHideLeavesBtn");
  const skipCharsBtn = document.getElementById("mmSkipCharsBtn");
  const resetBtn = document.getElementById("mmResetBtn");
  const searchA = document.getElementById("mmSearchA");
  const searchB = document.getElementById("mmSearchB");
  const skipInput = document.getElementById("mmSkip");
  const clearA = document.getElementById("mmClearA");
  const clearB = document.getElementById("mmClearB");
  const clearSkip = document.getElementById("mmClearSkip");

  const refreshPaths = () => {
    updateMindmapToolbarButtons();
    if (mindmapFocusPairOnly) {
      initMindmapGraph();
    } else {
      renderMindmapMatcher(buildMindmapGraphModel(mindmapRowsData));
    }
  };

  if (skipCharsBtn && !skipCharsBtn.dataset.mmBound) {
    skipCharsBtn.dataset.mmBound = "1";
    skipCharsBtn.addEventListener("click", (e) => {
      e.preventDefault();
      mindmapSkipOtherChars = !mindmapSkipOtherChars;
      refreshPaths();
    });
  }

  if (focusBtn && !focusBtn.dataset.mmBound) {
    focusBtn.dataset.mmBound = "1";
    focusBtn.addEventListener("click", (e) => {
      e.preventDefault();
      mindmapFocusPairOnly = !mindmapFocusPairOnly;
      initMindmapGraph();
    });
  }

  if (leavesBtn && !leavesBtn.dataset.mmBound) {
    leavesBtn.dataset.mmBound = "1";
    leavesBtn.addEventListener("click", (e) => {
      e.preventDefault();
      mindmapHideLeaves = !mindmapHideLeaves;
      initMindmapGraph();
    });
  }

  if (resetBtn && !resetBtn.dataset.mmBound) {
    resetBtn.dataset.mmBound = "1";
    resetBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (mindmapNetwork) mindmapNetwork.fit({ animation: true });
    });
  }

  if (searchA && !searchA.dataset.mmBound) {
    searchA.dataset.mmBound = "1";
    searchA.addEventListener("input", (e) => {
      mindmapQueryA = e.target.value;
      refreshPaths();
    });
  }

  if (searchB && !searchB.dataset.mmBound) {
    searchB.dataset.mmBound = "1";
    searchB.addEventListener("input", (e) => {
      mindmapQueryB = e.target.value;
      refreshPaths();
    });
  }

  if (skipInput && !skipInput.dataset.mmBound) {
    skipInput.dataset.mmBound = "1";
    skipInput.addEventListener("input", (e) => {
      mindmapSkipQuery = e.target.value;
      refreshPaths();
    });
  }

  if (clearA && !clearA.dataset.mmBound) {
    clearA.dataset.mmBound = "1";
    clearA.addEventListener("click", () => {
      mindmapQueryA = "";
      refreshPaths();
    });
  }

  if (clearB && !clearB.dataset.mmBound) {
    clearB.dataset.mmBound = "1";
    clearB.addEventListener("click", () => {
      mindmapQueryB = "";
      refreshPaths();
    });
  }

  if (clearSkip && !clearSkip.dataset.mmBound) {
    clearSkip.dataset.mmBound = "1";
    clearSkip.addEventListener("click", () => {
      mindmapSkipQuery = "";
      refreshPaths();
    });
  }
}

function initMindmapGraph() {
  const container = document.getElementById("mindmapGraph");
  if (!container || typeof vis === "undefined") return;

  attachMindmapButtonListeners();

  const model = buildMindmapGraphModel(mindmapRowsData);
  const filtered = getFilteredGraphElements(model);
  const visNodes = buildVisNodesArray(filtered.nodes, filtered.edges, model.adj);

  if (mindmapNetwork) {
    mindmapNetwork.destroy();
    mindmapNetwork = null;
  }

  mindmapNodesDS = new vis.DataSet(visNodes);
  mindmapEdgesDS = new vis.DataSet(filtered.edges);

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

  updateMindmapToolbarButtons();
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
  attachMindmapButtonListeners();
}

async function loadMindmapData() {
  const statusEl = document.getElementById("mmStatus");
  if (!MINDMAP_CSV_URL) {
    mindmapRowsData = [];
    if (statusEl) statusEl.textContent = "Brak skonfigurowanego linku CSV mapy myśli.";
    return;
  }

  try {
    if (statusEl) statusEl.textContent = "Pobieranie danych mapy myśli z CSV...";
    const res = await fetch(MINDMAP_CSV_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    const parsed = parseMindmapCsvText(csvText);
    mindmapRowsData = parsed;
    if (statusEl) {
      statusEl.textContent = parsed.length
        ? `Załadowano ${mindmapRowsData.length} wierszy mapy myśli.`
        : "CSV mapy myśli jest pusty.";
    }
    if (mindmapInitialized) {
      initMindmapGraph();
    }
  } catch (err) {
    mindmapRowsData = [];
    if (statusEl) {
      statusEl.textContent = `Nie udało się pobrać CSV (${err.message}).`;
    }
  }
}

function renderMindmapTab() {
  if (!mindmapInitialized) {
    mindmapInitialized = true;
    bindMindmapEvents();
  }
  initMindmapGraph();
}
