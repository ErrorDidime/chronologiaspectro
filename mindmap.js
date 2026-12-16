let mindmapFocusPairOnly = false;
let mindmapHideLeaves = false;
let mindmapHideTinyInSummary = true;
let mindmapIncludeStoryThreads = false;
let mindmapSkipOtherChars = false;
let mindmapSkipQuery = "";
let mindmapExpandedGroups = new Set();

// Mapa: znormalizowane id -> { id, label, kind }
// kind: "main" | "external" | "hub" | "mid" | "tiny"
// hub = _0, mid = _1, tiny = brak końcówki (poza postaciami)
const mindmapNodeMetaMap = new Map();

function normalizeNodeId(raw) {
  return String(raw || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function registerOrParseToken(raw) {
  const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return { id: "", label: "", kind: "tiny" };

  // 1. Postać spoza listy: nazwa_X
  const extMatch = cleaned.match(/^(.+?)_x$/i);
  if (extMatch) {
    const baseLabel = extMatch[1].trim().replace(/\s+/g, " ");
    const mainCanon = mainCanonicalMap.get(baseLabel.toLowerCase());
    const finalLabel = mainCanon || baseLabel;
    const id = normalizeNodeId(finalLabel);
    const kind = mainCanon ? "main" : "external";

    if (kind === "external" && id) {
      mindmapExternalCharNames.add(id);
    }
    if (id && !mindmapNodeMetaMap.has(id)) {
      mindmapNodeMetaMap.set(id, { id, label: finalLabel, kind });
    }
    return { id, label: finalLabel, kind };
  }

  // 2. Główny Węzeł: nazwa_0
  const hubMatch = cleaned.match(/^(.+?)_0$/);
  if (hubMatch) {
    const baseLabel = hubMatch[1].trim().replace(/\s+/g, " ");
    const mainCanon = mainCanonicalMap.get(baseLabel.toLowerCase());
    if (mainCanon) {
      const id = normalizeNodeId(mainCanon);
      if (!mindmapNodeMetaMap.has(id)) {
        mindmapNodeMetaMap.set(id, { id, label: mainCanon, kind: "main" });
      }
      return { id, label: mainCanon, kind: "main" };
    }

    const id = normalizeNodeId(baseLabel);
    const existing = mindmapNodeMetaMap.get(id);
    const finalLabel = existing ? existing.label : baseLabel;
    mindmapNodeMetaMap.set(id, { id, label: finalLabel, kind: "hub" });
    return { id, label: finalLabel, kind: "hub" };
  }

  // 3. Węzeł pośredni: nazwa_1
  const midMatch = cleaned.match(/^(.+?)_1$/);
  if (midMatch) {
    const baseLabel = midMatch[1].trim().replace(/\s+/g, " ");
    const mainCanon = mainCanonicalMap.get(baseLabel.toLowerCase());
    if (mainCanon) {
      const id = normalizeNodeId(mainCanon);
      if (!mindmapNodeMetaMap.has(id)) {
        mindmapNodeMetaMap.set(id, { id, label: mainCanon, kind: "main" });
      }
      return { id, label: mainCanon, kind: "main" };
    }

    const id = normalizeNodeId(baseLabel);
    const existing = mindmapNodeMetaMap.get(id);
    const finalLabel = existing ? existing.label : baseLabel;
    mindmapNodeMetaMap.set(id, { id, label: finalLabel, kind: "mid" });
    return { id, label: finalLabel, kind: "mid" };
  }

  // 4. Nasza postać
  const mainCanon = mainCanonicalMap.get(cleaned.toLowerCase());
  if (mainCanon) {
    const id = normalizeNodeId(mainCanon);
    if (!mindmapNodeMetaMap.has(id)) {
      mindmapNodeMetaMap.set(id, { id, label: mainCanon, kind: "main" });
    }
    return { id, label: mainCanon, kind: "main" };
  }

  // 5. Zachowanie wcześniejszego typu (_X / _0 / _1)
  const id = normalizeNodeId(cleaned);
  if (mindmapExternalCharNames.has(id)) {
    const existing = mindmapNodeMetaMap.get(id);
    const finalLabel = existing ? existing.label : cleaned;
    mindmapNodeMetaMap.set(id, { id, label: finalLabel, kind: "external" });
    return { id, label: finalLabel, kind: "external" };
  }

  const prevMeta = mindmapNodeMetaMap.get(id);
  if (prevMeta) {
    return prevMeta;
  }

  // 6. Węzeł malutki
  const meta = { id, label: cleaned, kind: "tiny" };
  mindmapNodeMetaMap.set(id, meta);
  return meta;
}

function getMindmapNodeMeta(nodeId) {
  const id = normalizeNodeId(nodeId);
  if (mindmapNodeMetaMap.has(id)) return mindmapNodeMetaMap.get(id);

  const mainCanon = mainCanonicalMap.get(id);
  if (mainCanon) return { id, label: mainCanon, kind: "main" };
  if (mindmapExternalCharNames.has(id)) return { id, label: nodeId, kind: "external" };
  return { id, label: String(nodeId || ""), kind: "tiny" };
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
  if (meta.kind === "hub") {
    return "#c084fc";
  }
  if (meta.kind === "mid") {
    return "#93c5fd";
  }
  return MINDMAP_GRAY_COLOR;
}

function splitMindmapTokens(raw) {
  return String(raw || "")
    .split(/[,;]+/)
    .map((s) => registerOrParseToken(s).id)
    .filter(Boolean);
}

function rebuildMindmapExternalSet(rows) {
  mindmapExternalCharNames.clear();
  mindmapNodeMetaMap.clear();

  MAIN_CHARACTERS.forEach((c) => {
    const id = normalizeNodeId(c.name);
    mindmapNodeMetaMap.set(id, { id, label: c.name, kind: "main" });
  });

  rows.forEach((r) => {
    [...String(r.ktoco || "").split(/[,;]+/), ...String(r.wezly || "").split(/[,;]+/)].forEach((raw) => {
      const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
      if (!cleaned) return;
      if (/_x$/i.test(cleaned) || /_0$/.test(cleaned) || /_1$/.test(cleaned)) {
        registerOrParseToken(cleaned);
      }
    });
  });

  rows.forEach((r) => {
    [...String(r.ktoco || "").split(/[,;]+/), ...String(r.wezly || "").split(/[,;]+/)].forEach((raw) => {
      registerOrParseToken(raw);
    });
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

  function addEdge(fromId, toId, color) {
    if (!fromId || !toId || fromId === toId) return;
    nodesSet.add(fromId);
    nodesSet.add(toId);
    addAdj(fromId, toId);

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
    const sourceId = registerOrParseToken(r.ktoco).id;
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
    tagOwners
  };
}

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

  const edgePairs = edges.map((e) => ({
    a: e.from,
    b: e.to,
    degA: (adj.get(e.from) || new Set()).size,
    degB: (adj.get(e.to) || new Set()).size
  }));

  const iterations = 190;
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

        if (dist < 280) {
          const rep = (280 - dist) * 0.2;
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
        ? 82 + Math.min(75, Math.max(e.degA, e.degB) * 8)
        : 115 + Math.min(130, (e.degA + e.degB) * 8);

      const spring = (dist - idealLen) * 0.13;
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
    if (meta.kind === "external" && !seen.has(meta.id)) {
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

// Główny szkielet: tylko Postacie (main/external) oraz Główne Węzły (_0)
function getMajorBackbone(pathIds) {
  return pathIds.filter((id) => {
    const k = getMindmapCharKind(id);
    return k === "main" || k === "external" || k === "hub";
  });
}

// Węzły pośrednie (_1) na ścieżce
function getMidNodesInPath(pathIds) {
  return pathIds.filter((id) => getMindmapCharKind(id) === "mid");
}

// Węzły malutkie (bez końcówki, niebędące postacią)
function getTinyNodesInPath(pathIds) {
  return pathIds.filter((id) => getMindmapCharKind(id) === "tiny");
}

function formatPathLabels(pathIds) {
  return pathIds.map((id) => getMindmapNodeLabel(id)).join(" → ");
}

function hasDirectEdge(model, aId, bId) {
  return Boolean(model.adj.get(aId) && model.adj.get(aId).has(bId));
}

function findMindmapPathGroups(model, startId, goalId, skippedIds = new Set()) {
  if (!startId || !goalId || startId === goalId) return [];
  if (skippedIds.has(startId) || skippedIds.has(goalId)) return [];

  const rawResults = [];
  const maxDepth = 7;

  function dfs(curr, visited, path) {
    if (curr === goalId) {
      rawResults.push([...path]);
      return;
    }
    if (path.length > maxDepth) return;

    for (const nxt of model.adj.get(curr) || []) {
      if (visited.has(nxt)) continue;
      if (skippedIds.has(nxt)) continue;
      if (mindmapSkipOtherChars && nxt !== goalId && isMindmapCharacterNode(nxt)) {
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
  if (!rawResults.length) return [];

  const directExists = hasDirectEdge(model, startId, goalId);

  function getPathPriority(path) {
    if (path.length === 2) return 0;
    if (directExists) return 2;
    return path.length <= 4 ? 1 : 2;
  }

  rawResults.sort((a, b) => {
    const prioA = getPathPriority(a);
    const prioB = getPathPriority(b);
    if (prioA !== prioB) return prioA - prioB;
    if (a.length !== b.length) return a.length - b.length;
    return formatPathLabels(a).localeCompare(formatPathLabels(b), "pl");
  });

  const groupsByBackbone = new Map();

  for (const cand of rawResults) {
    const backbone = getMajorBackbone(cand);
    const prio = getPathPriority(cand);
    const backboneKey = `${prio}__${backbone.join("|")}`;

    if (!groupsByBackbone.has(backboneKey)) {
      groupsByBackbone.set(backboneKey, {
        id: `grp__${backboneKey || cand.join("|")}`,
        priority: prio,
        backbone,
        representative: cand,
        minLen: cand.length,
        variants: [cand]
      });
    } else {
      const grp = groupsByBackbone.get(backboneKey);
      if (cand.length < grp.minLen) {
        grp.minLen = cand.length;
        grp.representative = cand;
        grp.variants = [cand];
      } else if (cand.length === grp.minLen) {
        grp.variants.push(cand);
      }
    }
  }

  const allGroups = Array.from(groupsByBackbone.values()).sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    if (a.representative.length !== b.representative.length) {
      return a.representative.length - b.representative.length;
    }
    return formatPathLabels(a.representative).localeCompare(formatPathLabels(b.representative), "pl");
  });

  if (directExists && !mindmapIncludeStoryThreads && allGroups.length > 1) {
    const mainGroup = allGroups[0];
    const storyVariants = allGroups.slice(1).flatMap((g) => g.variants);
    return [
      {
        ...mainGroup,
        variants: [...mainGroup.variants, ...storyVariants]
      }
    ];
  }

  return allGroups;
}

// Zwija warianty tak, aby nie powtarzać wspólnego ciągu od początku,
// lecz pokazać podsumowanie węzłów _1 oraz rozgałęzienia węzłów malutkich
function buildCompactVariantSummary(group) {
  const allMid = new Set();
  const branchMap = new Map();

  group.variants.forEach((pathIds) => {
    getMidNodesInPath(pathIds).forEach((m) => allMid.add(getMindmapNodeLabel(m)));

    // Wyciągamy pary (ostatni punkt kotwiczny -> rozgałęzienie malutkich)
    const anchors = pathIds.filter((id) => {
      const k = getMindmapCharKind(id);
      return k === "main" || k === "external" || k === "hub" || k === "mid";
    });

    let tinyBuffer = [];
    let lastAnchor = getMindmapNodeLabel(pathIds[0]);

    for (let i = 1; i < pathIds.length; i++) {
      const id = pathIds[i];
      const kind = getMindmapCharKind(id);
      if (kind === "tiny") {
        tinyBuffer.push(getMindmapNodeLabel(id));
      } else {
        const currentLabel = getMindmapNodeLabel(id);
        if (tinyBuffer.length) {
          const key = `${lastAnchor} → ${currentLabel}`;
          if (!branchMap.has(key)) branchMap.set(key, new Set());
          branchMap.get(key).add(tinyBuffer.join(" → "));
          tinyBuffer = [];
        }
        if (anchors.includes(id)) {
          lastAnchor = currentLabel;
        }
      }
    }
  });

  return {
    midNodes: Array.from(allMid),
    branches: Array.from(branchMap.entries()).map(([edgeName, tinySet]) => ({
      edgeName,
      tinyChains: Array.from(tinySet)
    }))
  };
}

function getFilteredGraphElements(model) {
  const allChars = getAllMindmapSelectableCharacters(model);
  const charA = resolveMindmapCharacterQuery(mindmapQueryA, allChars);
  const charB = resolveMindmapCharacterQuery(mindmapQueryB, allChars);
  const skippedIds = resolveSkippedNodeIds(mindmapSkipQuery, model);

  let allowedNodes = new Set(model.nodes);

  if (mindmapFocusPairOnly && charA && charB && charA.id !== charB.id) {
    const groups = findMindmapPathGroups(model, charA.id, charB.id, skippedIds);
    const pathNodes = new Set([charA.id, charB.id]);
    groups.forEach((g) => {
      g.variants.forEach((p) => p.forEach((nodeId) => pathNodes.add(nodeId)));
    });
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
  const storyBtn = document.getElementById("mmStoryModeBtn");
  const skipCharsBtn = document.getElementById("mmSkipCharsBtn");
  const hintEl = document.getElementById("mmGraphHint");

  if (focusBtn) focusBtn.classList.toggle("is-toggled", mindmapFocusPairOnly);
  if (leavesBtn) leavesBtn.classList.toggle("is-toggled", mindmapHideLeaves);
  if (storyBtn) storyBtn.classList.toggle("is-toggled", mindmapIncludeStoryThreads);
  if (skipCharsBtn) skipCharsBtn.classList.toggle("is-toggled", mindmapSkipOtherChars);

  if (hintEl) {
    const parts = [];
    if (mindmapFocusPairOnly) parts.push("widok tylko ścieżek A ↔ B");
    if (mindmapHideLeaves) parts.push("ukryte luźne końcówki");
    if (mindmapSkipOtherChars) parts.push("bez pośrednich postaci");
    if (mindmapSkipQuery.trim()) parts.push(`pominięto: ${mindmapSkipQuery.trim()}`);
    hintEl.textContent = parts.length ? `Aktywne filtry: ${parts.join(" • ")}` : "Przeciągaj lub kliknij węzeł";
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
    summaryEl.textContent = "Wpisz imiona dwóch postaci.";
    pathsEl.innerHTML = "";
    return;
  }

  if (charA.id === charB.id) {
    summaryEl.textContent = `Ta sama postać (${charA.name}).`;
    pathsEl.innerHTML = "";
    return;
  }

  const groups = findMindmapPathGroups(model, charA.id, charB.id, skippedIds);
  const totalPaths = groups.reduce((acc, g) => acc + g.variants.length, 0);

  if (!groups.length) {
    summaryEl.innerHTML = `<strong>${escapeHtml(charA.name)}</strong> ↔ <strong>${escapeHtml(charB.name)}</strong> • Brak`;
    pathsEl.innerHTML = `<div class="sub">Brak połączenia dla wybranych filtrów.</div>`;
    return;
  }

  summaryEl.innerHTML = `<strong>${escapeHtml(charA.name)}</strong> ↔ <strong>${escapeHtml(charB.name)}</strong> • <strong>${groups.length}</strong> <span class="sub">(${totalPaths} tras)</span>`;

  pathsEl.innerHTML = groups
    .map((g, gIdx) => {
      const repPath = g.representative;
      // W głównym tytule pokazujemy wyłącznie Postacie oraz węzły _0
      const titleNodes = getMajorBackbone(repPath);
      const displayTitleNodes = titleNodes.length >= 2 ? titleNodes : repPath;

      const midInGroup = Array.from(
        new Set(g.variants.flatMap((v) => getMidNodesInPath(v).map((id) => getMindmapNodeLabel(id))))
      );

      const extraCount = g.variants.length - 1;
      const isExpanded = mindmapExpandedGroups.has(g.id);
      const compact = isExpanded ? buildCompactVariantSummary(g) : null;

      const variantsBoxHtml = isExpanded
        ? `
          <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(167,139,250,0.22);display:flex;flex-direction:column;gap:8px;">
            ${
              compact.midNodes.length
                ? `<div class="sub" style="font-size:11.5px;color:#93c5fd;"><strong>Pośrednie (_1):</strong> ${escapeHtml(compact.midNodes.join(", "))}</div>`
                : ""
            }
            ${
              compact.branches.length
                ? compact.branches
                    .map(
                      (br) => `
                      <div class="sub" style="line-height:1.45;">
                        <div style="color:#e9d5ff;font-weight:700;font-size:11.5px;">${escapeHtml(br.edgeName)}:</div>
                        <div style="padding-left:8px;">${br.tinyChains.map((tc) => `• ${escapeHtml(tc)}`).join("<br/>")}</div>
                      </div>
                    `
                    )
                    .join("")
                : `<div class="sub">Brak dodatkowych węzłów malutkich na tej trasie.</div>`
            }
          </div>
        `
        : "";

      return `
        <div class="mindmap-path-card" data-mm-group-idx="${gIdx}">
          <div class="mindmap-card-head" style="cursor:pointer;" data-mm-select-group="${gIdx}">
            <span class="mindmap-card-title">${escapeHtml(formatPathLabels(displayTitleNodes))}</span>
            <span class="mindmap-badge">${repPath.length - 1} ${repPath.length - 1 === 1 ? "krok" : "kroki"}</span>
          </div>
          ${
            midInGroup.length
              ? `<p class="mindmap-card-desc">Węzły _1: ${escapeHtml(midInGroup.join(", "))}</p>`
              : `<p class="mindmap-card-desc">${displayTitleNodes.length === 2 ? "Bezpośrednie połączenie" : "Główny szkielet (_0 / postacie)"}</p>`
          }
          ${
            extraCount > 0
              ? `<button type="button" class="mindmap-more-btn" data-mm-expand-id="${escapeAttr(g.id)}" style="margin-top:6px;padding:4px 8px;font-size:11px;">${
                  isExpanded ? "Zwiń warianty" : `Pokaż warianty (+${extraCount})`
                }</button>`
              : ""
          }
          ${variantsBoxHtml}
        </div>
      `;
    })
    .join("");

  pathsEl.querySelectorAll("[data-mm-select-group]").forEach((head) => {
    head.addEventListener("click", () => {
      const gIdx = Number(head.dataset.mmSelectGroup);
      if (mindmapActivePathIdx === gIdx) {
        mindmapActivePathIdx = -1;
        mindmapHighlightedPathNodes = null;
      } else {
        mindmapActivePathIdx = gIdx;
        const activeNodes = new Set();
        groups[gIdx].variants.forEach((v) => v.forEach((nodeId) => activeNodes.add(nodeId)));
        mindmapHighlightedPathNodes = Array.from(activeNodes);
      }

      pathsEl.querySelectorAll("[data-mm-group-idx]").forEach((c, idx) => {
        c.classList.toggle("active-path", idx === mindmapActivePathIdx);
      });

      applyMindmapPathHighlight();
    });
  });

  pathsEl.querySelectorAll("[data-mm-expand-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const gid = btn.dataset.mmExpandId;
      if (mindmapExpandedGroups.has(gid)) {
        mindmapExpandedGroups.delete(gid);
      } else {
        mindmapExpandedGroups.add(gid);
      }
      renderMindmapMatcher(model);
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
        ? "Postać spoza listy (_X)"
        : meta.kind === "hub"
          ? "Główny węzeł (_0)"
          : meta.kind === "mid"
            ? "Węzeł pośredni (_1)"
            : "Węzeł malutki";

  const outList = mindmapRowsData
    .filter((r) => registerOrParseToken(r.ktoco).id === meta.id)
    .flatMap((r) => splitMindmapTokens(r.wezly))
    .map((id) => getMindmapNodeLabel(id));

  const inSources = mindmapRowsData
    .filter((r) => splitMindmapTokens(r.wezly).includes(meta.id))
    .map((r) => getMindmapNodeLabel(registerOrParseToken(r.ktoco).id));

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
    const bg = meta.kind === "hub" ? "#221049" : meta.kind === "mid" ? "#151c38" : "#170a33";
    const fontCol = "#f3e8ff";
    const p = posMap.get(nodeId) || { x: 0, y: 0 };

    return {
      id: nodeId,
      label: meta.label,
      baseBg: bg,
      x: p.x,
      y: p.y,
      shape: "box",
      margin: meta.kind === "tiny" ? 7 : 9,
      borderWidth: meta.kind === "hub" ? 2.6 : meta.kind === "mid" ? 2.2 : 2,
      color: {
        background: bg,
        border: col,
        highlight: { background: "#271354", border: "#ffffff" }
      },
      font: {
        color: fontCol,
        size: meta.kind === "tiny" ? 12 : 13,
        bold: meta.kind === "main" || meta.kind === "hub"
      }
    };
  });
}

function attachMindmapButtonListeners() {
  const focusBtn = document.getElementById("mmFocusPairBtn");
  const leavesBtn = document.getElementById("mmHideLeavesBtn");
  const storyBtn = document.getElementById("mmStoryModeBtn");
  const skipCharsBtn = document.getElementById("mmSkipCharsBtn");
  const resetBtn = document.getElementById("mmResetBtn");
  const searchA = document.getElementById("mmSearchA");
  const searchB = document.getElementById("mmSearchB");
  const skipInput = document.getElementById("mmSkip");
  const clearA = document.getElementById("mmClearA");
  const clearB = document.getElementById("mmClearB");
  const clearSkip = document.getElementById("mmClearSkip");

  const refreshPaths = () => {
    mindmapExpandedGroups.clear();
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

  if (storyBtn && !storyBtn.dataset.mmBound) {
    storyBtn.dataset.mmBound = "1";
    storyBtn.addEventListener("click", (e) => {
      e.preventDefault();
      mindmapIncludeStoryThreads = !mindmapIncludeStoryThreads;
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
