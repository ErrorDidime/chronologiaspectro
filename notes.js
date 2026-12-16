function parseNotesFromText(rawText) {
  const normalized = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const blocks = normalized
    .split(/\n\s*-{3,}\s*\n/g)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    const lines = block.split("\n");
    const firstLine = (lines[0] || "").trim();
    const titleMatch = firstLine.match(/^(?:tytu[łl]|notatka)\s*:\s*(.+)$/i);
    const title = titleMatch
      ? titleMatch[1].trim()
      : (firstLine || `Notatka ${idx + 1}`);
    const content = lines.slice(1).join("\n").trim();

    return {
      id: `doc-note-${idx + 1}`,
      title,
      content
    };
  });
}

function renderCustomNotes() {
  const tilesEl = document.getElementById("customNotesTiles");
  const previewEl = document.getElementById("customNotePreview");
  if (!tilesEl || !previewEl) return;

  if (!customNotesData.length) {
    tilesEl.innerHTML = `<div class="note-card"><p class="detail-empty">Brak notatek do wyświetlenia.</p></div>`;
    previewEl.innerHTML = `<p class="detail-empty" style="margin:0;">Brak wybranej notatki.</p>`;
    return;
  }

  if (!customNotesData.some((n) => n.id === selectedCustomNoteId)) {
    selectedCustomNoteId = customNotesData[0].id;
  }

  tilesEl.innerHTML = customNotesData.map((note) => {
    const isActive = note.id === selectedCustomNoteId;
    return `
      <button
        type="button"
        class="custom-note-tile ${isActive ? "active" : ""}"
        data-custom-note-id="${escapeAttr(note.id)}"
      >
        <div class="custom-note-tile-title">
          ${createColorSparkBadge("#d8b4fe", 11)}
          <span>${escapeHtml(note.title)}</span>
        </div>
        <div class="custom-note-tile-excerpt">${escapeHtml(note.content || "Brak treści")}</div>
      </button>
    `;
  }).join("");

  tilesEl.querySelectorAll("[data-custom-note-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCustomNoteId = btn.dataset.customNoteId;
      renderCustomNotes();
    });
  });

  const currentNote = customNotesData.find((n) => n.id === selectedCustomNoteId) || customNotesData[0];
  previewEl.innerHTML = `
    <h3 class="custom-note-preview-title">${escapeHtml(currentNote.title)}</h3>
    <div class="custom-note-preview-body">${
      currentNote.content
        ? escapeHtml(currentNote.content)
        : "<span class='detail-empty'>Ta notatka nie ma jeszcze treści.</span>"
    }</div>
  `;
}

async function loadCustomNotesData() {
  const statusEl = document.getElementById("customNotesStatus");
  if (!DOC_NOTES_TXT_URL) {
    if (statusEl) {
      statusEl.textContent = "Tryb podglądu • Wklej link eksportu .txt z Dokumentu Google w DOC_NOTES_TXT_URL.";
    }
    return;
  }

  try {
    if (statusEl) statusEl.textContent = "Pobieranie notatek z Dokumentu Google...";
    const res = await fetch(DOC_NOTES_TXT_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const parsed = parseNotesFromText(text);
    if (parsed.length > 0) {
      customNotesData = parsed;
      if (!customNotesData.some((n) => n.id === selectedCustomNoteId)) {
        selectedCustomNoteId = parsed[0].id;
      }
      if (statusEl) {
        statusEl.textContent = `Załadowano ${parsed.length} notatek z dokumentu.`;
      }
    } else if (statusEl) {
      statusEl.textContent = "Dokument jest pusty lub nie zawiera wpisów oddzielonych ---.";
    }
  } catch (err) {
    if (statusEl) {
      statusEl.textContent = `Nie udało się pobrać dokumentu (${err.message}). Wyświetlam notatki przykładowe.`;
    }
  }
}
