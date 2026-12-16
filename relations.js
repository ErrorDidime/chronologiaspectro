function dobierzKolorRelacji(typ) {
  if (!typ) return "#888888";
  const t = typ.toLowerCase().trim();

  if (t.includes("romans") || t.includes("miłość") || t.includes("milosc") || t.includes("zauroczenie")) return "#ff3ec9";
  if (t.includes("obsesja") || t.includes("rywal")) return "#b026ff";
  if (t.includes("przyjaźń") || t.includes("przyjazn") || t.includes("zaufanie")) return "#00f7ff";
  if (t.includes("rodzina") || t.includes("siostra") || t.includes("brat") || t.includes("krew")) return "#b6c2d1";
  if (t.includes("mentor") || t.includes("uczeń") || t.includes("uczen") || t.includes("opieka")) return "#39ff14";
  if (t.includes("kontrakt") || t.includes("dług") || t.includes("dlug") || t.includes("szantaż") || t.includes("szantaz")) return "#ffd700";
  if (t.includes("praca") || t.includes("sojusz") || t.includes("współprac") || t.includes("wspolprac")) return "#34A8AA";
  if (t.includes("informator") || t.includes("znajom")) return "#7b68ee";
  if (t.includes("ex") || t.includes("wróg") || t.includes("wrog") || t.includes("nienawi")) return "#ff3b5c";
  if (t.includes("skomplikowane")) return "#ff8a00";

  return "#888888";
}

function pokazPopupRelacji(odKogo, doKogo, opis, kategoria, kolorLinii) {
  document.getElementById("rpg-popup-title").innerHTML = `${escapeHtml(odKogo)} <span style="color:${escapeAttr(kolorLinii)}; opacity:0.85; margin: 0 10px;">✦</span> ${escapeHtml(doKogo)}`;
  document.getElementById("rpg-popup-badge").innerText = `[ ${String(kategoria || "Związek").toUpperCase()} ]`;
  document.getElementById("rpg-popup-badge").style.color = kolorLinii;
  document.getElementById("rpg-popup-desc").innerText = opis || kategoria || "Brak opisu relacji.";
  document.getElementById("rpg-popup-desc").style.borderLeftColor = kolorLinii;

  document.getElementById("rpg-popup").style.display = "flex";
}

function zamknijPopup() {
  document.getElementById("rpg-popup").style.display = "none";
}

document.getElementById("rpg-popup").addEventListener("click", function (e) {
  if (e.target === this) zamknijPopup();
});

function pobierzCSVVis(url) {
  return new Promise((resolve) => {
    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: function (results) {
        resolve(results.data || []);
      },
      error: function () {
        resolve([]);
      }
    });
  });
}

function createPlaceholderAvatar(label, borderHex) {
  const initials = String(label || "?")
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1e0e42"/><text x="40" y="47" font-family="sans-serif" font-size="26" font-weight="bold" fill="${borderHex}" text-anchor="middle">${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function getCircleNodeCoords(index, totalCount, radius) {
  if (totalCount <= 1) return { x: 0, y: 0 };
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / totalCount;
  return {
    x: Math.round(radius * Math.cos(angle)),
    y: Math.round(radius * Math.sin(angle))
  };
}

function applyCircleLayoutPositions(radius) {
  if (!relationsNetwork || !relationsNodesDataSet) return;
  const validNodes = rawRelationsNodes.filter((w) => w.ID && w.Imie);
  const total = validNodes.length;
  const updates = validNodes.map((w, idx) => {
    const pos = getCircleNodeCoords(idx, total, radius);
    return {
      id: w.ID.trim(),
      x: pos.x,
      y: pos.y
    };
  });
  relationsNodesDataSet.update(updates);
  relationsNetwork.fit({ animation: { duration: 350, easingFunction: "easeInOutQuad" } });
}

function updateRelationsHighlight(charId) {
  if (!relationsNodesDataSet || !relationsEdgesDataSet) return;

  const validNodes = rawRelationsNodes.filter((w) => w.ID && w.Imie);
  const allEdges = relationsEdgesDataSet.get();

  if (!charId) {
    relationsNodesDataSet.update(
      validNodes.map((w) => {
        const isNPC = w.Rodzaj && w.Rodzaj.trim().toUpperCase() === "NPC";
        const charColor = characterColorMap.get(String(w.Imie).trim().toLowerCase());
        const baseBorder = isNPC ? "#ff8a00" : (charColor || "#d8b4fe");
        return {
          id: w.ID.trim(),
          opacity: 1,
          borderWidth: 2.5,
          color: {
            border: baseBorder,
            background: "#170a33",
            highlight: { border: isNPC ? "#ff3b5c" : "#ffffff", background: "#1e0e42" },
            hover: { border: isNPC ? "#ff3b5c" : "#ffffff" }
          }
        };
      })
    );

    relationsEdgesDataSet.update(
      allEdges.map((edge) => ({
        id: edge.id,
        width: 2.2,
        opacity: 1,
        color: {
          color: edge.baseColor,
          highlight: edge.baseColor,
          hover: edge.baseColor
        }
      }))
    );
    return;
  }

  const connectedNodeIds = new Set([charId]);
  allEdges.forEach((edge) => {
    if (edge.from === charId || edge.to === charId) {
      connectedNodeIds.add(edge.from);
      connectedNodeIds.add(edge.to);
    }
  });

  relationsNodesDataSet.update(
    validNodes.map((w) => {
      const nid = w.ID.trim();
      const isSelected = nid === charId;
      const isConnected = connectedNodeIds.has(nid);
      const isNPC = w.Rodzaj && w.Rodzaj.trim().toUpperCase() === "NPC";
      const charColor = characterColorMap.get(String(w.Imie).trim().toLowerCase());
      const baseBorder = isNPC ? "#ff8a00" : (charColor || "#d8b4fe");

      return {
        id: nid,
        opacity: isConnected ? 1 : 0.24,
        borderWidth: isSelected ? 4.5 : 2.5,
        color: {
          border: isSelected ? "#ffffff" : baseBorder,
          background: "#170a33"
        }
      };
    })
  );

  relationsEdgesDataSet.update(
    allEdges.map((edge) => {
      const isRelated = edge.from === charId || edge.to === charId;
      return {
        id: edge.id,
        width: isRelated ? 2.2 : 1.1,
        opacity: isRelated ? 1 : 0.16,
        color: {
          color: isRelated ? edge.baseColor : "rgba(164, 150, 201, 0.16)",
          highlight: isRelated ? edge.baseColor : "rgba(164, 150, 201, 0.16)",
          hover: isRelated ? edge.baseColor : "rgba(164, 150, 201, 0.16)"
        }
      };
    })
  );
}

function renderRelationsSidePanel() {
  const tagsContainer = document.getElementById("relationsCharTags");
  const listContainer = document.getElementById("relationsSideList");
  const titleEl = document.getElementById("relationsSideTitle");
  const clearBtn = document.getElementById("clearRelationCharBtn");

  const validNodes = rawRelationsNodes.filter((w) => w.ID && w.Imie);
  const nodeNameById = new Map(validNodes.map((w) => [w.ID.trim(), w.Imie.trim()]));

  tagsContainer.innerHTML = validNodes.map((w) => {
    const nid = w.ID.trim();
    const name = w.Imie.trim();
    const isNPC = w.Rodzaj && w.Rodzaj.trim().toUpperCase() === "NPC";
    const charColor = isNPC
      ? "#ff8a00"
      : (characterColorMap.get(name.toLowerCase()) || "#d8b4fe");
    const isActive = selectedRelationCharId === nid;

    return `
      <button
        type="button"
        class="rel-char-tag ${isActive ? "active" : ""}"
        data-rel-char-id="${escapeAttr(nid)}"
      >
        ${createColorSparkBadge(charColor, 10)}
        <span>${escapeHtml(name)}</span>
      </button>
    `;
  }).join("");

  tagsContainer.querySelectorAll("[data-rel-char-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const clickedId = btn.dataset.relCharId;
      selectRelationCharacter(selectedRelationCharId === clickedId ? null : clickedId);
    });
  });

  if (clearBtn) {
    clearBtn.style.display = selectedRelationCharId ? "inline-block" : "none";
    clearBtn.onclick = () => selectRelationCharacter(null);
  }

  if (!selectedRelationCharId) {
    titleEl.textContent = "Relacje postaci";
    listContainer.innerHTML = `
      <p class="detail-empty">
        Kliknij awatar postaci na grafie lub wybierz jej tag powyżej, aby wyświetlić opis wszystkich jej relacji.
      </p>
    `;
    return;
  }

  const selectedName = nodeNameById.get(selectedRelationCharId) || selectedRelationCharId;
  titleEl.textContent = `Relacje: ${selectedName}`;

  const matchingEdges = rawRelationsEdges.filter((w) => {
    const fromId = (w.Od || "").trim();
    const toId = (w.Do || "").trim();
    return fromId === selectedRelationCharId || toId === selectedRelationCharId;
  });

  if (matchingEdges.length === 0) {
    listContainer.innerHTML = `<p class="detail-empty">Brak wpisanych relacji dla tej postaci.</p>`;
    return;
  }

  listContainer.innerHTML = matchingEdges.map((w) => {
    const fromId = (w.Od || "").trim();
    const toId = (w.Do || "").trim();
    const isOutgoing = fromId === selectedRelationCharId;
    const otherId = isOutgoing ? toId : fromId;
    const otherName = nodeNameById.get(otherId) || otherId;
    const directionLabel = isOutgoing
      ? `${selectedName} → ${otherName}`
      : `${otherName} → ${selectedName}`;
    const typ = (w.Typ || "Związek").trim();
    const opis = (w.Opis || typ || "Brak opisu relacji.").trim();
    const color = dobierzKolorRelacji(typ);

    return `
      <article class="relation-entry-card" style="--rel-color:${escapeAttr(color)}">
        <div class="relation-entry-top">
          <span class="relation-entry-target">${escapeHtml(directionLabel)}</span>
          <span class="relation-entry-badge">${escapeHtml(typ)}</span>
        </div>
        <p class="relation-entry-desc">${escapeHtml(opis)}</p>
      </article>
    `;
  }).join("");
}

function selectRelationCharacter(charId) {
  selectedRelationCharId = charId;
  updateRelationsHighlight(charId);
  renderRelationsSidePanel();
}

async function generujSiec() {
  const statusEl = document.getElementById("relationsStatus");

  if (RELATIONS_NODES_CSV_URL.includes("TUTAJ_WKLEJ_LINK") || RELATIONS_EDGES_CSV_URL.includes("TUTAJ_WKLEJ_LINK")) {
    rawRelationsNodes = [...SAMPLE_RELATIONS_NODES];
    rawRelationsEdges = [...SAMPLE_RELATIONS_EDGES];
    statusEl.textContent = "Tryb podglądu • Układ w okręgu";
  } else {
    statusEl.textContent = "Pobieranie mapy relacji z arkusza...";
    rawRelationsNodes = await pobierzCSVVis(RELATIONS_NODES_CSV_URL);
    rawRelationsEdges = await pobierzCSVVis(RELATIONS_EDGES_CSV_URL);
    statusEl.textContent = `Załadowano ${rawRelationsNodes.length} postaci i ${rawRelationsEdges.length} relacji • Kliknij awatar lub tag po prawej`;
  }

  const validNodes = rawRelationsNodes.filter((w) => w.ID && w.Imie);
  const totalNodes = validNodes.length;

  relationsNodesDataSet = new vis.DataSet(
    validNodes.map((wiersz, idx) => {
      const isNPC = wiersz.Rodzaj && wiersz.Rodzaj.trim().toUpperCase() === "NPC";
      const charColor = characterColorMap.get(String(wiersz.Imie).trim().toLowerCase());
      const ramkaWezla = isNPC ? "#ff8a00" : (charColor || "#d8b4fe");
      const ramkaHover = isNPC ? "#ff3b5c" : "#ffffff";
      const imgUrl = (wiersz.Zdjecie || "").trim() || createPlaceholderAvatar(wiersz.Imie, ramkaWezla);
      const coords = getCircleNodeCoords(idx, totalNodes, circleRadius);

      return {
        id: wiersz.ID.trim(),
        label: wiersz.Imie.trim(),
        x: coords.x,
        y: coords.y,
        shape: "circularImage",
        image: imgUrl,
        title: isNPC ? "NPC" : undefined,
        color: {
          border: ramkaWezla,
          background: "#170a33",
          highlight: { border: ramkaHover, background: "#1e0e42" },
          hover: { border: ramkaHover }
        },
        font: {
          color: ramkaWezla,
          face: "Inter, sans-serif",
          size: 14,
          strokeWidth: 3,
          strokeColor: "#0b031a"
        }
      };
    })
  );

  const pairCounts = new Map();
  const validEdges = rawRelationsEdges.filter((w) => w.Od && w.Do);
  validEdges.forEach((w) => {
    const a = w.Od.trim();
    const b = w.Do.trim();
    const key = [a, b].sort().join("__");
    pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
  });

  const pairSeen = new Map();
  relationsEdgesDataSet = new vis.DataSet(
    validEdges.map((wiersz, idx) => {
      const fromId = wiersz.Od.trim();
      const toId = wiersz.Do.trim();
      const key = [fromId, toId].sort().join("__");
      const seenIdx = pairSeen.get(key) || 0;
      pairSeen.set(key, seenIdx + 1);

      const hasPair = (pairCounts.get(key) || 0) > 1;
      const smoothConfig = hasPair
        ? {
            enabled: true,
            type: seenIdx % 2 === 0 ? "curvedCW" : "curvedCCW",
            roundness: 0.16
          }
        : {
            enabled: true,
            type: "curvedCW",
            roundness: 0.05
          };

      const relKolor = dobierzKolorRelacji(wiersz.Typ);
      return {
        id: `edge_${idx}`,
        from: fromId,
        to: toId,
        baseColor: relKolor,
        kategoriaRelacji: (wiersz.Typ || "Związek").trim(),
        opisRelacji: (wiersz.Opis || wiersz.Typ || "").trim(),
        smooth: smoothConfig,
        opacity: 1,
        color: {
          color: relKolor,
          highlight: relKolor,
          hover: relKolor
        }
      };
    })
  );

  const container = document.getElementById("relacje-siec");
  const data = { nodes: relationsNodesDataSet, edges: relationsEdgesDataSet };

  const options = {
    nodes: {
      borderWidth: 2.5,
      borderWidthSelected: 4.5,
      size: 32,
      shadow: { enabled: true, color: "rgba(0, 0, 0, 0.85)", size: 12, x: 0, y: 0 }
    },
    edges: {
      width: 2.2,
      selectionWidth: 3.5
    },
    interaction: {
      hover: true,
      tooltipDelay: 100,
      dragNodes: true
    },
    physics: {
      enabled: false
    }
  };

  relationsNetwork = new vis.Network(container, data, options);
  relationsNetwork.fit({ animation: false });

  relationsNetwork.on("click", function (params) {
    if (params.nodes.length > 0) {
      const clickedNodeId = params.nodes[0];
      selectRelationCharacter(selectedRelationCharId === clickedNodeId ? null : clickedNodeId);
    } else if (params.edges.length > 0) {
      const krawedz = relationsEdgesDataSet.get(params.edges[0]);
      const nodeOd = relationsNodesDataSet.get(krawedz.from);
      const nodeDo = relationsNodesDataSet.get(krawedz.to);
      const nazwaOd = nodeOd ? nodeOd.label : krawedz.from;
      const nazwaDo = nodeDo ? nodeDo.label : krawedz.to;

      pokazPopupRelacji(nazwaOd, nazwaDo, krawedz.opisRelacji, krawedz.kategoriaRelacji, krawedz.baseColor);
    } else {
      selectRelationCharacter(null);
    }
  });

  relationsNetwork.on("hoverEdge", function () { relationsNetwork.canvas.body.container.style.cursor = "pointer"; });
  relationsNetwork.on("blurEdge", function () { relationsNetwork.canvas.body.container.style.cursor = "default"; });
  relationsNetwork.on("hoverNode", function () { relationsNetwork.canvas.body.container.style.cursor = "pointer"; });
  relationsNetwork.on("blurNode", function () { relationsNetwork.canvas.body.container.style.cursor = "default"; });

  const sliderEl = document.getElementById("circleRadiusSlider");
  const sliderValEl = document.getElementById("circleRadiusValue");
  const resetBtnEl = document.getElementById("resetRelationsLayoutBtn");

  if (sliderEl && sliderValEl) {
    sliderEl.value = String(circleRadius);
    sliderValEl.textContent = `${circleRadius} px`;

    sliderEl.oninput = () => {
      circleRadius = Number(sliderEl.value) || 340;
      sliderValEl.textContent = `${circleRadius} px`;
      applyCircleLayoutPositions(circleRadius);
    };
  }

  if (resetBtnEl) {
    resetBtnEl.onclick = () => {
      applyCircleLayoutPositions(circleRadius);
    };
  }

  renderRelationsSidePanel();
}
