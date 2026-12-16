let mindmapFocusPairOnly = false;
let mindmapHideLeaves = false;
let mindmapIncludeStoryThreads = false;
let mindmapSkipOtherChars = false;
let mindmapSkipQuery = "";
let mindmapExpandedCards = new Set();

const MAX_DISPLAY_GROUPS = 8;
const MAX_THREADS_PER_CARD = 12;

// Mapa: znormalizowane id -> { id, label, role }
// role: "char" | "hub" | "thread"
// - "char"   : nasza postać lub Tier X
// - "hub"    : Tier 1 (główny węzeł / filar)
// - "thread" : Tier 2, Tier 3, N lub puste (niebędące postacią) - drobne hasła / wątki
const mindmapNodeMetaMap = new Map();

function normalizeNodeId(raw) {
  return String(raw || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function classifyNodeRole(rawName, rawTier) {
  const cleaned = String(rawName || "").trim().replace(/\s+/g, " ");
  const tier = String(rawTier || "").trim().toUpperCase();
  const id = normalizeNodeId(cleaned);
  if (!id) return { id: "", label: "", role: "thread" };

  const mainCanon = mainCanonicalMap.get(id);
  if (mainCanon && (!tier || tier === "M")) {
    return { id, label: mainCanon, role: "char" };
  }

  if (tier === "X") {
    return { id, label: cleaned, role: "char" };
  }

  if (tier === "1") {
    return { id, label: cleaned, role: "hub" };
  }

  if (mainCanon) {
    return { id, label: mainCanon, role: "char" };
  }

  // Tier 2, Tier 3, N oraz puste (poza postaciami) traktujemy jako drobne hasła / wątki
  return { id, label: cleaned, role: "thread" };
}

function ensureNodeRegistered(rawName, explicitTier = null) {
  const cleaned = String(rawName || "").trim().replace(/\s+/g, " ");
  const id = normalizeNodeId(cleaned);
  if (!id) return { id: "", label: "", role: "thread" };

  if (explicitTier !== null) {
    const meta = classifyNodeRole(cleaned, explicitTier);
    mindmapNodeMetaMap.set(id, meta);
    if (meta.role === "char" && !mainCanonicalMap.has(id)) {
      mindmapExternalCharNames.add(id);
    }
    return meta;
  }

  if (mindmapNodeMetaMap.has(id)) {
    return mindmapNodeMetaMap.get(id);
  }

  const meta = classifyNodeRole(cleaned, "");
  mindmapNodeMetaMap.set(id, meta);
  return meta;
}

function getMindmapNodeMeta(nodeId) {
  const id = normalizeNodeId(nodeId);
  if (mindmapNodeMetaMap.has(id)) return mindmapNodeMetaMap.get(id);
  return ensureNodeRegistered(nodeId);
}

function getMindmapCharKind(nodeId) {
  const role = getMindmapNodeMeta(nodeId).role;
  if (role === "char") {
    return mainCanonicalMap.has(normalizeNodeId(nodeId)) ? "main" : "external";
  }
  if (role === "hub") return "hub";
  return "tiny";
}

function isMindmapCharacterNode(nodeId) {
  return getMindmapNodeMeta(nodeId).role === "char";
}

function getMindmapNodeLabel(nodeId) {
  return getMindmapNodeMeta(nodeId).label;
}

function getMindmapNodeColor(nodeId) {
  const meta = getMindmapNodeMeta(nodeId);
  if (meta.role === "char") {
    const isMain = mainCanonicalMap.has(meta.id);
    return isMain
      ? characterColorMap.get(meta.label.toLowerCase()) || MINDMAP_GRAY_COLOR
      : MINDMAP_EXTERNAL_CHAR_COLOR;
  }
  if (meta.role === "hub") {
    return "#c084fc";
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
    mindmapNodeMetaMap.set(id, { id, label: c.name, role: "char" });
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
    const sourceId = ensureNodeRegistered(r.ktoco, r.tier ?? "").id;
    const targetIds = splitMindmapTokens(r.wezly);
    if (!sourceId) return;

    nodesSet.add(sourceId);
    const srcMeta = getMindmapNodeMeta(sourceId);
    const edgeCol =
      srcMeta.role === "char" && mainCanonicalMap.has(srcMeta.id)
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
    if (meta.role === "char" && !seen.has(meta.id)) {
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

// Szkielet karty: tylko Postacie ("char") oraz Główne węzły ("hub")
function getSkeletonNodes(pathIds) {
  const middle = pathIds.slice(1, -1).filter((id) => {
    const role = getMindmapNodeMeta(id).role;
    return role === "char" || role === "hub";
  });
  return [pathIds[0], ...middle, pathIds[pathIds.length - 1]];
}

function getThreadNodes(pathIds) {
  return pathIds.slice(1, -1).filter((id) => getMindmapNodeMeta(id).role === "thread");
}

function formatPathLabels(pathIds) {
  return pathIds.map((id) => getMindmapNodeLabel(id)).join(" → ");
}

function hasDirectEdge(model, aId, bId) {
  return Boolean(model.adj.get(aId) && model.adj.get(aId).has(bId));
}

// Buduje przejrzyste karty połączeń:
// - Domyślnie pokazuje najkrótsze / główne mosty z unikalnym szkieletem (Postacie + Główne węzły),
//   a drobne hasła/wątki chowa w rozwijanych szczegółach karty.
// - Po włączeniu "Wątki fabularne" dorzuca również dalsze / szersze połączenia między A a B.
function findMindmapConnectionCards(model, startId, goalId, skippedIds = new Set()) {
  if (!startId || !goalId || startId === goalId) return [];
  if (skippedIds.has(startId) || skippedIds.has(goalId)) return [];

  const rawPaths = [];
  const maxDepth = mindmapIncludeStoryThreads ? 7 : 5;

  function dfs(curr, visited, path) {
    if (curr === goalId) {
      rawPaths.push([...path]);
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
  if (!rawPaths.length) return [];

  const directExists = hasDirectEdge(model, startId, goalId);
  const shortestLen = Math.min(...rawPaths.map((p) => p.length));

  rawPaths.sort((a, b) => {
    if (a.length !== b.length) return a.length - b.length;
    return formatPathLabels(a).localeCompare(formatPathLabels(b), "pl");
  });

  const cardMap = new Map();

  for (const p of rawPaths) {
    const isDirect = p.length === 2;
    const isPrimary = isDirect || (!directExists && p.length <= shortestLen + 1);
    if (!mindmapIncludeStoryThreads && !isPrimary) continue;

    const skeleton = getSkeletonNodes(p);
    const skeletonKey = skeleton.join("|");

    if (!cardMap.has(skeletonKey)) {
      cardMap.set(skeletonKey, {
        id: `card__${skeletonKey}`,
        skeleton,
        minSteps: p.length - 1,
        isDirect,
        isStory: !isPrimary,
        threads: new Set(),
        samplePaths: []
      });
    }

    const card = cardMap.get(skeletonKey);
    if (p.length - 1 < card.minSteps) {
      card.minSteps = p.length - 1;
    }
    getThreadNodes(p).forEach((tId) => card.threads.add(getMindmapNodeLabel(tId)));
    if (card.samplePaths.length < 4) {
      card.samplePaths.push(formatPathLabels(p));
    }
  }

  return Array.from(cardMap.values())
    .sort((a, b) => {
      if (a.isStory !== b.isStory) return a.isStory ? 1 : -1;
      if (a.minSteps !== b.minSteps) return a.minSteps - b.minSteps;
      return formatPathLabels(a.skeleton).localeCompare(formatPathLabels(b.skeleton), "pl");
    })
    .slice(0, MAX_DISPLAY_GROUPS);
}

function getFilteredGraphElements(model) {
  const allChars = getAllMindmapSelectableCharacters(model);
  const charA = resolveMindmapCharacterQuery(mindmapQueryA, allChars);
  const charB = resolveMindmapCharacterQuery(mindmapQueryB, allChars);
  const skippedIds = resolveSkippedNodeIds(mindmapSkipQuery, model);

  let allowedNodes = new Set(model.nodes);

  if (mindmapFocusPairOnly && charA && charB && charA.id !== charB.id) {
    const cards = findMindmapConnectionCards(model, charA.id, charB.id, skippedIds);
    const pathNodes = new Set([charA.id, charB.id]);
    cards.forEach((c) => {
      c.skeleton.forEach((nodeId) => pathNodes.add(nodeId));
      c.threads.forEach((lbl) => pathNodes.add(normalizeNodeId(lbl)));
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
    if (mindmapFocusPairOnly) parts.push("tylko trasy A ↔ B");
    if (mindmapHideLeaves) parts.push("bez luźnych końcówek");
    if (mindmapSkipOtherChars) parts.push("bez innych postaci");
    if (mindmapSkipQuery.trim()) parts.push(`pominięto: ${mindmapSkipQuery.trim()}`);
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

  const cards = findMindmapConnectionCards(model, charA.id, charB.id, skippedIds);

  if (!cards.length) {
    summaryEl.innerHTML = `<strong>${escapeHtml(charA.name)}</strong> ↔ <strong>${escapeHtml(charB.name)}</strong> • Brak`;
    pathsEl.innerHTML = `<div class="sub">Brak połączenia dla ustawionych filtrów.</div>`;
    return;
  }

  summaryEl.innerHTML = `<strong>${escapeHtml(charA.name)}</strong> ↔ <strong>${escapeHtml(charB.name)}</strong> • <strong>${cards.length}</strong>`;

  pathsEl.innerHTML = cards
    .map((c, idx) => {
      const threadsArr = Array.from(c.threads);
      const visibleThreads = threadsArr.slice(0, MAX_THREADS_PER_CARD);
      const hiddenThreadsCount = Math.max(0, threadsArr.length - visibleThreads.length);
      const hasDetails = threadsArr.length > 0 || c.samplePaths.length > 1;
      const isExpanded = mindmapExpandedCards.has(c.id);

      const hookText = c.isDirect
        ? "Bezpośrednie połączenie"
        : c.skeleton.length > 2
          ? `Główne punkty: ${c.skeleton.slice(1, -1).map((id) => getMindmapNodeLabel(id)).join(", ")}`
          : threadsArr.length
            ? `Wątki po drodze: ${visibleThreads.slice(0, 3).join(", ")}`
            : "Połączenie przez wątki";

      const detailsHtml = isExpanded
        ? `
          <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(167,139,250,0.2);display:flex;flex-direction:column;gap:6px;">
            ${
              visibleThreads.length
                ? `<div class="sub" style="line-height:1.45;"><strong style="color:#e9d5ff;">Wątki:</strong> ${escapeHtml(visibleThreads.join(", "))}${hiddenThreadsCount ? ` (+${hiddenThreadsCount})` : ""}</div>`
                : ""
            }
            ${
              c.samplePaths.length
                ? `<div class="sub" style="line-height:1.45;"><strong style="color:#c4b5fd;">Przykładowe drogi:</strong><br/>${c.samplePaths.map((sp) => `• ${escapeHtml(sp)}`).join("<br/>")}</div>`
                : ""
            }
          </div>
        `
        : "";

      return `
        <div class="mindmap-path-card" data-mm-card-idx="${idx}">
          <div class="mindmap-card-head" style="cursor:pointer;" data-mm-select-card="${idx}">
            <span class="mindmap-card-title">${escapeHtml(formatPathLabels(c.skeleton))}</span>
            <span class="mindmap-badge">${c.isStory ? "Wątek • " : ""}${c.minSteps} ${c.minSteps === 1 ? "krok" : "kroki"}</span>
          </div>
          <p class="mindmap-card-desc">${escapeHtml(hookText)}</p>
          ${
            hasDetails
              ? `<button type="button" class="mindmap-more-btn" data-mm-expand-card="${escapeAttr(c.id)}" style="margin-top:6px;padding:4px 8px;font-size:11px;">${
                  isExpanded ? "Zwiń szczegóły" : "Szczegóły i wątki"
                }</button>`
              : ""
          }
          ${detailsHtml}
        </div>
      `;
    })
    .join("");

  pathsEl.querySelectorAll("[data-mm-select-card]").forEach((head) => {
    head.addEventListener("click", () => {
      const idx = Number(head.dataset.mmSelectCard);
      if (mindmapActivePathIdx === idx) {
        mindmapActivePathIdx = -1;
        mindmapHighlightedPathNodes = null;
      } else {
        mindmapActivePathIdx = idx;
        const activeIds = new Set(cards[idx].skeleton);
        cards[idx].threads.forEach((lbl) => activeIds.add(normalizeNodeId(lbl)));
        mindmapHighlightedPathNodes = Array.from(activeIds);
      }

      pathsEl.querySelectorAll("[data-mm-card-idx]").forEach((el, i) => {
        el.classList.toggle("active-path", i === mindmapActivePathIdx);
      });

      applyMindmapPathHighlight();
    });
  });

  pathsEl.querySelectorAll("[data-mm-expand-card]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const cid = btn.dataset.mmExpandCard;
      if (mindmapExpandedCards.has(cid)) {
        mindmapExpandedCards.delete(cid);
      } else {
        mindmapExpandedCards.add(cid);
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
    meta.role === "char"
      ? (mainCanonicalMap.has(meta.id) ? "Nasza postać" : "Postać (Tier X)")
      : meta.role === "hub"
        ? "Główny węzeł (Tier 1)"
        : "Wątek / hasło";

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
    const bg = meta.role === "hub" ? "#221049" : "#170a33";
    const fontCol = "#f3e8ff";
    const p = posMap.get(nodeId) || { x: 0, y: 0 };

    return {
      id: nodeId,
      label: meta.label,
      baseBg: bg,
      x: p.x,
      y: p.y,
      shape: "box",
      margin: meta.role === "thread" ? 7 : 9,
      borderWidth: meta.role === "hub" ? 2.6 : 2,
      color: {
        background: bg,
        border: col,
        highlight: { background: "#271354", border: "#ffffff" }
      },
      font: {
        color: fontCol,
        size: meta.role === "thread" ? 12 : 13,
        bold: meta.role === "char" || meta.role === "hub"
      }
    };
  });
}

function attachMindmapButtonListeners() {
  const focusBtn = document.getElementById("mmFocusPairBtn");
  const leavesBtn = document.getElementById("mmHideLeavesBtn");
  const storyBtn = document.getElementById("mmStoryModeBtn");
  const skipCharsBtn = document.getElementById("mmSkipCharsBtn");
  const swapBtn = document.getElementById("mmSwapBtn");
  const resetBtn = document.getElementById("mmResetBtn");
  const searchA = document.getElementById("mmSearchA");
  const searchB = document.getElementById("mmSearchB");
  const skipInput = document.getElementById("mmSkip");
  const clearA = document.getElementById("mmClearA");
  const clearB = document.getElementById("mmClearB");
  const clearSkip = document.getElementById("mmClearSkip");

  const refreshPaths = () => {
    mindmapExpandedCards.clear();
    updateMindmapToolbarButtons();
    if (mindmapFocusPairOnly) {
      initMindmapGraph();
    } else {
      renderMindmapMatcher(buildMindmapGraphModel(mindmapRowsData));
    }
  };

  if (swapBtn && !swapBtn.dataset.mmBound) {
    swapBtn.dataset.mmBound = "1";
    swapBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const tmp = mindmapQueryA;
      mindmapQueryA = mindmapQueryB;
      mindmapQueryB = tmp;
      refreshPaths();
    });
  }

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
