function getSceneTrackSpan(scene) {
  const indices = scene.postacie
    .map((name) => MAIN_CHARACTERS.findIndex((c) => c.name === name))
    .filter((i) => i !== -1);
  if (indices.length === 0) return { min: 0, max: 0 };
  return {
    min: Math.min(...indices),
    max: Math.max(...indices)
  };
}

function spansOverlap(spanA, spanB) {
  return spanA.min <= spanB.max && spanB.min <= spanA.max;
}

function buildTimelineRows(sortedScenes) {
  const rows = [];
  let i = 0;

  while (i < sortedScenes.length) {
    const baseNum = Number(sortedScenes[i].baseKolejnosc);
    const sameBaseGroup = [];
    while (i < sortedScenes.length && Number(sortedScenes[i].baseKolejnosc) === baseNum) {
      sameBaseGroup.push(sortedScenes[i]);
      i++;
    }

    const chronoOrder = [...sameBaseGroup].sort((a, b) => a.kolejnosc - b.kolejnosc);
    const lanesBottomUp = [];

    for (const sc of chronoOrder) {
      const scSpan = getSceneTrackSpan(sc);
      let placedLane = null;
      for (const lane of lanesBottomUp) {
        const collides = lane.scenes.some((existing) => spansOverlap(getSceneTrackSpan(existing), scSpan));
        if (!collides) {
          placedLane = lane;
          break;
        }
      }
      if (placedLane) {
        placedLane.scenes.push(sc);
      } else {
        lanesBottomUp.push({ scenes: [sc] });
      }
    }

    const lanesTopDown = lanesBottomUp.reverse();
    const prevRow = rows.length > 0 ? rows[rows.length - 1] : null;
    const groupHasLetters = sameBaseGroup.some((s) => s.hasLetterGroup);

    lanesTopDown.forEach((lane, laneIdx) => {
      const isFirstInGroup = laneIdx === 0;
      let gapTop = 0;

      if (isFirstInGroup && prevRow) {
        const diff = Math.max(0, Number(prevRow.baseKolejnosc) - baseNum);
        if (diff > 0) {
          gapTop = Math.round(12 + Math.min(96, Math.sqrt(Math.max(0, diff - 1)) * 14));
        }
      }

      const height = groupHasLetters ? 25 : 44;
      const uniqueLabels = Array.from(new Set(lane.scenes.map((s) => `#${s.kolejnoscLabel}`)));
      rows.push({
        baseKolejnosc: baseNum,
        labelText: uniqueLabels.join(" / "),
        scenes: lane.scenes,
        height,
        gapTop
      });
    });
  }

  return rows;
}

function getRowTopForThreshold(rows, bodyEl, threshold) {
  for (const r of rows) {
    const rNum = Number(r.dataset.baseKolejnosc ?? r.dataset.kolejnosc);
    if (rNum < threshold) {
      return r.offsetTop;
    }
  }
  return bodyEl.scrollHeight;
}

function positionThresholdLines() {
  const bodyEl = document.getElementById("chartBody");
  const rows = Array.from(bodyEl.querySelectorAll(".scene-row"));

  if (rows.length === 0) {
    cutoffOverlayEl.classList.remove("visible");
    pastOverlayEl.style.display = "none";
    return;
  }

  pastOverlayEl.style.display = "flex";
  pastOverlayEl.style.top = `${getRowTopForThreshold(rows, bodyEl, PAST_CUTOFF)}px`;

  if (cutoffValue === null) {
    cutoffOverlayEl.classList.remove("visible");
  } else {
    cutoffOverlayEl.style.top = `${getRowTopForThreshold(rows, bodyEl, cutoffValue)}px`;
    cutoffBadgeEl.textContent = `Nieprzekraczalna Linia Chronologii (#${cutoffValue})`;
    cutoffOverlayEl.classList.add("visible");
  }
}

function formatStatusLabel(status) {
  if (status === "plan") return "zaplanowana";
  if (status === "w trakcie") return "w trakcie";
  return "zakończona";
}

function showHoverLabel(event, scene, extraNote) {
  const sameDayTag = scene.hasLetterGroup ? " • ten sam dzień" : "";
  const statusText = scene.status === "plan"
    ? " • zaplanowana"
    : (scene.status === "w trakcie" ? " • w trakcie" : "");
  const noteText = extraNote
    ? `${extraNote}${sameDayTag}${statusText}`
    : `${sameDayTag}${statusText}`.replace(/^ • /, "");
  hoverLabelEl.innerHTML = `
    #${escapeHtml(scene.kolejnoscLabel)} — ${escapeHtml(scene.tytul)}
    ${noteText ? `<span class="hover-label-sub">${escapeHtml(noteText)}</span>` : ""}
  `;
  hoverLabelEl.classList.add("visible");
  moveHoverLabel(event);
}

function moveHoverLabel(event) {
  hoverLabelEl.style.left = `${event.clientX}px`;
  hoverLabelEl.style.top = `${event.clientY}px`;
}

function hideHoverLabel() {
  hoverLabelEl.classList.remove("visible");
}

function renderDetail(scene) {
  const panel = document.getElementById("detailPanel");
  if (!scene) {
    panel.innerHTML = `
      <h2>Szczegóły sceny</h2>
      <p class="detail-empty">Kliknij dowolną iskrę lub scenę na osi, żeby zobaczyć pełny opis i uczestników.</p>
    `;
    return;
  }

  const participants = [
    ...scene.postacie,
    ...scene.goscie.map((g) => `${g} (spoza głównych linii)`)
  ];

  const accentColor = getSceneAccentColor(scene);
  const neonColor = lightenHex(accentColor, 0.55);
  const sparkIconPath = createSparkPath(9, 9, 8.2, 8.2, 1.5);
  const sparkIconSvg = `
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="${sparkIconPath}" fill="${neonColor}" stroke="${accentColor}" stroke-width="1.2" />
    </svg>
  `;

  const hasLink = Boolean(scene.link);
  const buttonHtml = hasLink
    ? `<a class="thread-btn" style="--thread-color:${escapeAttr(accentColor)};--thread-neon:${escapeAttr(neonColor)}" href="${escapeAttr(scene.link)}" target="_blank" rel="noopener noreferrer">${sparkIconSvg}<span>przejdź do wątku</span></a>`
    : `<span class="thread-btn disabled" style="--thread-color:${escapeAttr(accentColor)};--thread-neon:${escapeAttr(neonColor)}" aria-disabled="true">${sparkIconSvg}<span>przejdź do wątku</span></span>`;

  panel.innerHTML = `
    <h2>${escapeHtml(scene.tytul)}</h2>
    <div class="detail-row">
      <span class="detail-label">Pozycja na osi</span>
      #${escapeHtml(scene.kolejnoscLabel)} • ${escapeHtml(formatStatusLabel(scene.status))}
      ${scene.hasLetterGroup ? `<br><span class="detail-empty">Ten sam dzień (grupa #${scene.baseKolejnosc})</span>` : ""}
      ${scene.baseKolejnosc < PAST_CUTOFF ? `<br><span class="detail-empty">Poniżej linii przeszłości (#${PAST_CUTOFF})</span>` : ""}
    </div>
    <div class="detail-row">
      <span class="detail-label">Uczestnicy</span>
      ${participants.length ? escapeHtml(participants.join(", ")) : "Brak wpisanych"}
    </div>
    <div class="detail-row">
      <span class="detail-label">Opis</span>
      ${scene.opis ? escapeHtml(scene.opis) : "<span class='detail-empty'>Brak opisu</span>"}
    </div>
    ${buttonHtml}
  `;
}

function renderTimeline() {
  const trackSpacing = 76;
  const stageWidth = 34 + MAIN_CHARACTERS.length * trackSpacing;
  const rankColWidth = 72;

  const headersStage = document.getElementById("tracksHeadersStage");
  headersStage.style.width = `${stageWidth}px`;
  headersStage.innerHTML = "";

  MAIN_CHARACTERS.forEach((char, idx) => {
    const pill = document.createElement("div");
    pill.className = "char-header-pill";
    pill.style.left = `${getTrackX(idx, trackSpacing)}px`;
    pill.style.color = char.color;
    pill.textContent = char.name;
    headersStage.appendChild(pill);
  });

  const bodyEl = document.getElementById("chartBody");
  Array.from(bodyEl.querySelectorAll(".vertical-track-line, .scene-row")).forEach((el) => el.remove());

  MAIN_CHARACTERS.forEach((char, idx) => {
    const vLine = document.createElement("div");
    vLine.className = "vertical-track-line";
    vLine.style.left = `${rankColWidth + getTrackX(idx, trackSpacing)}px`;
    vLine.style.background = char.color;
    if (activeFilter !== "ALL") {
      if (activeFilter === char.name) vLine.classList.add("highlighted");
      else vLine.classList.add("dimmed");
    }
    bodyEl.appendChild(vLine);
  });

  const sorted = [...scenesData].sort((a, b) => b.kolejnosc - a.kolejnosc);
  const timelineRows = buildTimelineRows(sorted);
  const isPlanned = (s) => s.status === "plan";
  const isInProgress = (s) => s.status === "w trakcie";

  timelineRows.forEach((rowInfo, rowIdx) => {
    const rowHeight = rowInfo.height;
    const cy = rowHeight / 2;

    const hasSelectedScene = rowInfo.scenes.some((sc) => getSceneUniqueKey(sc) === selectedSceneKey);

    const row = document.createElement("div");
    row.className = `scene-row ${hasSelectedScene ? "selected" : ""}`;
    row.style.height = `${rowHeight}px`;
    if (rowInfo.gapTop > 0) {
      row.style.marginTop = `${rowInfo.gapTop}px`;
    }
    row.dataset.baseKolejnosc = String(rowInfo.baseKolejnosc);

    const rankCell = document.createElement("div");
    rankCell.className = "rank-cell";
    rankCell.textContent = rowInfo.labelText;

    const rowStage = document.createElement("div");
    rowStage.className = "tracks-row-stage";
    rowStage.style.width = `${stageWidth}px`;
    rowStage.style.height = `${rowHeight}px`;

    const svg = createSvgEl("svg", {
      class: "spark-svg",
      viewBox: `0 0 ${stageWidth} ${rowHeight}`,
      width: stageWidth,
      height: rowHeight
    });
    const defs = createSvgEl("defs");
    svg.appendChild(defs);

    rowInfo.scenes.forEach((scene, scIdx) => {
      const matchesFilter = activeFilter === "ALL" || scene.postacie.includes(activeFilter);
      const groupEl = createSvgEl("g", {
        class: `scene-group-hit ${!matchesFilter ? "dimmed" : ""}`
      });

      groupEl.addEventListener("click", (e) => {
        e.stopPropagation();
        selectedSceneKey = getSceneUniqueKey(scene);
        renderTimeline();
        renderDetail(scene);
      });

      const anchorTrackIndices = scene.postacie
        .map((name) => MAIN_CHARACTERS.findIndex((c) => c.name === name))
        .filter((i) => i !== -1);

      const hasGuests = scene.goscie.length > 0;
      const guestAnchorIdx = anchorTrackIndices.length > 0 ? anchorTrackIndices[0] : 0;

      const nodesToDraw = [];

      anchorTrackIndices.forEach((tIdx) => {
        const isGuestInteraction = hasGuests && tIdx === guestAnchorIdx;
        const char = MAIN_CHARACTERS[tIdx];
        nodesToDraw.push({
          trackIdx: tIdx,
          x: getTrackX(tIdx, trackSpacing),
          color: char.color,
          neonColor: lightenHex(char.color, 0.58),
          isGuest: isGuestInteraction,
          hoverNote: isGuestInteraction
            ? `${scene.goscie.join(", ")} (przy ${char.name})`
            : char.name
        });
      });

      if (anchorTrackIndices.length === 0 && hasGuests) {
        const char = MAIN_CHARACTERS[guestAnchorIdx];
        nodesToDraw.push({
          trackIdx: guestAnchorIdx,
          x: getTrackX(guestAnchorIdx, trackSpacing),
          color: char.color,
          neonColor: lightenHex(char.color, 0.58),
          isGuest: true,
          hoverNote: scene.goscie.join(", ")
        });
      }

      const inProgress = isInProgress(scene);

      if (nodesToDraw.length >= 2) {
        const sortedNodes = [...nodesToDraw].sort((a, b) => a.x - b.x);
        for (let i = 0; i < sortedNodes.length - 1; i++) {
          const leftNode = sortedNodes[i];
          const rightNode = sortedNodes[i + 1];
          const gradId = `grad-${rowIdx}-${scIdx}-${i}`;
          const neonGradId = `neon-grad-${rowIdx}-${scIdx}-${i}`;
          const glowFilterId = `bridge-glow-${rowIdx}-${scIdx}-${i}`;

          const grad = createSvgEl("linearGradient", {
            id: gradId,
            x1: "0%",
            y1: "0%",
            x2: "100%",
            y2: "0%"
          });
          grad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": leftNode.color }));
          grad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": rightNode.color }));
          defs.appendChild(grad);

          const neonGrad = createSvgEl("linearGradient", {
            id: neonGradId,
            x1: "0%",
            y1: "0%",
            x2: "100%",
            y2: "0%"
          });
          neonGrad.appendChild(createSvgEl("stop", { offset: "0%", "stop-color": leftNode.neonColor }));
          neonGrad.appendChild(createSvgEl("stop", { offset: "100%", "stop-color": rightNode.neonColor }));
          defs.appendChild(neonGrad);

          if (inProgress) {
            createNeonGlowFilter(defs, glowFilterId, leftNode.neonColor);
          }

          const edgeHalfH = isPlanned(scene) ? 1.8 : 2.6;
          const midHalfH = isPlanned(scene) ? 0.9 : 1.2;
          const bridgePath = createSparkBridgePath(
            leftNode.x,
            rightNode.x,
            cy,
            edgeHalfH,
            midHalfH
          );

          const bridgeEl = createSvgEl("path", {
            d: bridgePath,
            fill: isPlanned(scene) ? "none" : (inProgress ? `url(#${neonGradId})` : `url(#${gradId})`),
            stroke: isPlanned(scene)
              ? `url(#${gradId})`
              : (inProgress ? `url(#${neonGradId})` : "none"),
            "stroke-width": isPlanned(scene)
              ? String(SPARK_STROKE_WIDTH * 0.75)
              : (inProgress ? "1.2" : "0"),
            filter: inProgress ? `url(#${glowFilterId})` : "none",
            opacity: "0.95"
          });
          bridgeEl.addEventListener("mouseenter", (e) => showHoverLabel(e, scene, ""));
          bridgeEl.addEventListener("mousemove", moveHoverLabel);
          bridgeEl.addEventListener("mouseleave", hideHoverLabel);
          groupEl.appendChild(bridgeEl);
        }
      }

      nodesToDraw.forEach((n, nIdx) => {
        const armX = n.isGuest ? 8.5 : 13;
        const armY = n.isGuest ? 10.5 : 15;
        const waist = n.isGuest ? 1.7 : 2.5;
        const sparkD = createSparkPath(n.x, cy, armX, armY, waist);
        const nodeGlowId = `node-glow-${rowIdx}-${scIdx}-${nIdx}`;

        if (inProgress) {
          createNeonGlowFilter(defs, nodeGlowId, n.neonColor);
        }

        const sparkEl = createSvgEl("path", {
          class: "spark-hit",
          d: sparkD,
          fill: isPlanned(scene) ? "#110626" : (inProgress ? n.neonColor : n.color),
          stroke: inProgress ? n.neonColor : n.color,
          "stroke-width": isPlanned(scene)
            ? String(SPARK_STROKE_WIDTH)
            : (inProgress ? "1.6" : "0.7"),
          filter: inProgress ? `url(#${nodeGlowId})` : "none"
        });

        sparkEl.addEventListener("mouseenter", (e) => showHoverLabel(e, scene, n.hoverNote));
        sparkEl.addEventListener("mousemove", moveHoverLabel);
        sparkEl.addEventListener("mouseleave", hideHoverLabel);
        groupEl.appendChild(sparkEl);
      });

      svg.appendChild(groupEl);
    });

    rowStage.appendChild(svg);
    row.appendChild(rankCell);
    row.appendChild(rowStage);
    bodyEl.appendChild(row);
  });

  positionThresholdLines();
}
