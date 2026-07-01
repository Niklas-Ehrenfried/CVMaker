import { getIcon, ALL_ICON_KEYS } from './icons.js';

function setValueByPath(obj, path, value) {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const key = isNaN(part) ? part : parseInt(part, 10);
    current = current[key];
  }
  const lastPart = parts[parts.length - 1];
  const lastKey = isNaN(lastPart) ? lastPart : parseInt(lastPart, 10);
  current[lastKey] = value;
}

export function renderEditor(data, container, onUpdate, onReorderOrStateChange) {
  if (!container) return;

  // Normalize items for hobbies, tag-cloud, two-column-list to be objects
  if (data && data.groups) {
    data.groups.forEach(group => {
      if (group.items && (group.type === 'hobbies' || group.type === 'tag-cloud' || group.type === 'two-column-list')) {
        group.items = group.items.map((item) => {
          if (typeof item === 'string') {
            return {
              name: item,
              description: '',
              collapsed: true
            };
          }
          if (item && item.collapsed === undefined) {
            item.collapsed = true;
          }
          return item;
        });
      }
    });
  }

  // Render Editor Shell
  let html = `
    <div class="editor-header">
      <h2>CV Editor</h2>
      <div class="editor-header-actions">
        <button id="btn-export-cv" class="editor-btn editor-btn-primary">Export (.cv)</button>
        <button id="btn-import-cv" class="editor-btn editor-btn-secondary">Import (.cv)</button>
        <button id="btn-reset-cv" class="editor-btn" style="background-color: #ef4444; color: white;" title="Zurücksetzen auf Standard-Daten">Zurücksetzen</button>
        <input type="file" id="cv-file-picker" accept=".cv" style="display: none;">
      </div>
    </div>

    <div class="editor-group-card">
      <div class="group-card-header">
        <span class="group-title">Globale Daten</span>
      </div>
      <div class="group-card-body">
        <div class="editor-field">
          <label>Name:</label>
          <input type="text" data-path="personal.name" value="${data.personal.name || ''}" class="editor-input">
        </div>
        <div class="editor-field">
          <label>Profilbild hochladen:</label>
          <div class="file-upload-wrapper" style="display: flex; gap: 0.5rem; align-items: center;">
            <button type="button" id="btn-upload-photo" class="editor-btn editor-btn-secondary" style="margin: 0; flex-grow: 1;">Foto auswählen...</button>
            <input type="file" id="photo-file-picker" accept="image/*" style="display: none;">
            ${data.personal.photo ? `<button type="button" id="btn-clear-photo" class="editor-btn text-danger" style="padding: 0.35rem 0.5rem;" title="Foto entfernen">✕</button>` : ''}
          </div>
          ${data.personal.photo ? `
            <div class="photo-preview-thumbnail" style="margin-top: 0.5rem;">
              <img src="${data.personal.photo}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid #334155;">
            </div>
          ` : ''}
        </div>
        <div class="editor-field">
          <label>Akzentfarbe (alle Stile):</label>
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <input type="color" data-path="personal.accentColor" value="${data.personal.accentColor || '#6366f1'}" style="width: 2.5rem; height: 2rem; border-radius: 0.25rem; border: 1px solid #334155; cursor: pointer; background: none; padding: 0.1rem;">
            <span style="font-size: 0.7rem; color: #94a3b8;">Leer lassen für Theme-Standard</span>
            ${data.personal.accentColor ? `<button type="button" id="btn-clear-accent" class="editor-btn text-danger" style="padding: 0.2rem 0.5rem; font-size: 0.7rem;">Zurücksetzen</button>` : ''}
          </div>
        </div>
        <div class="editor-field">
          <label>Über mich / Profilzusammenfassung:</label>
          <textarea data-path="personal.summary" class="editor-textarea" placeholder="Kurze Zusammenfassung über Sie..." rows="3">${data.personal.summary || ''}</textarea>
        </div>
      </div>
    </div>

    <!-- Create new group -->
    <div class="editor-group-card new-group-card">
      <div class="group-card-header">
        <span class="group-title">Neues Segment erstellen</span>
      </div>
      <div class="group-card-body">
        <div class="editor-field" style="margin-bottom: 0.5rem;">
          <label>Name (z.B. Zertifikate):</label>
          <input type="text" id="new-group-title" placeholder="Name..." class="editor-input">
        </div>
        <div class="editor-field" style="margin-bottom: 0.5rem;">
          <label>Segment-Typ:</label>
          <select id="new-group-type" class="editor-select">
            <option value="timeline">Zeitleiste (Timeline)</option>
            <option value="skills">Fähigkeiten (Sterne/Balken)</option>
            <option value="languages">Sprachen (Sterne/Balken)</option>
            <option value="hobbies">Hobbyliste (Freitext)</option>
            <option value="text-block">Textblock (Über mich)</option>
            <option value="tag-cloud">Tag-Cloud (Chips)</option>
            <option value="certificates">Zertifikate</option>
            <option value="references">Referenzen</option>
            <option value="two-column-list">Zweispaltige Liste</option>
          </select>
        </div>
        <div class="editor-field" style="margin-bottom: 0.75rem;">
          <label>Segment-Symbol (Icon):</label>
          <div id="new-group-icon-trigger" class="icon-picker-trigger" data-path="new-group.icon" data-value="">
            <span class="selected-icon-preview">
              <span style="font-size: 1rem;">Ø</span>
            </span>
            <span class="selected-icon-name">Kein Symbol</span>
          </div>
        </div>
        <button id="btn-create-group" class="editor-btn editor-btn-success" style="width: 100%;">Segment Erstellen</button>
      </div>
    </div>

    <!-- Groups list -->
    <div class="editor-groups-list">
  `;

  // Render each group
  data.groups.forEach((group, gIdx) => {
    const isCollapsed = group.collapsed !== false; // collapsed by default
    const typeLabel = group.type.toUpperCase();
    
    html += `
      <div class="editor-group-card ${group.visible === false ? 'group-hidden-dim' : ''}" data-group-index="${gIdx}" draggable="false">
        <div class="group-card-header group-header-clickable" data-group-index="${gIdx}" style="cursor: pointer;">
          <div class="group-title-wrapper">
            <span class="group-drag-handle" title="Verschieben">⠿</span>
            <span class="btn-toggle-group-collapse">
              ${isCollapsed ? '▸' : '▾'}
            </span>
            <span class="group-title" id="group-title-display-${gIdx}">${group.title || 'Ohne Titel'}</span>
            <span class="group-badge badge-${group.type}">${typeLabel}</span>
          </div>
          <div class="group-header-actions">
            <button class="btn-group-rename editor-action-btn" data-group-index="${gIdx}" title="Titel bearbeiten" style="font-size: 0.9rem;">✏</button>
            <button class="btn-group-visibility editor-action-btn ${group.visible === false ? 'visibility-hidden' : ''}" data-group-index="${gIdx}" title="${group.visible === false ? 'Einblenden' : 'Ausblenden'}" style="font-size: 1rem;">${group.visible === false ? '🙈' : '👁'}</button>
            <button class="btn-group-column btn-column-toggle ${group.column === 'left' ? 'col-active' : ''}" data-group-index="${gIdx}" data-column="left">Links</button>
            <button class="btn-group-column btn-column-toggle ${group.column === 'right' ? 'col-active' : ''}" data-group-index="${gIdx}" data-column="right">Rechts</button>
            <button class="btn-group-delete text-danger" data-group-index="${gIdx}" title="Segment löschen">🗑</button>
          </div>
        </div>
        
        <div class="group-card-body ${isCollapsed ? 'collapsed' : ''}">
          <!-- Group Settings -->
          <div class="group-scale-control">
            <label data-scale-label="${gIdx}">Schriftgröße Segment (${group.scale || 9}px):</label>
            <input type="range" data-path="groups.${gIdx}.scale" min="6.5" max="14" step="0.5" value="${group.scale || 9}" class="group-scale-slider" data-group-index="${gIdx}">
          </div>

          ${(group.type === 'skills' || group.type === 'languages') ? `
          <div class="editor-field" style="margin-bottom: 0.75rem;">
            <label>Anzeigestil (Bewertung):</label>
            <select data-path="groups.${gIdx}.ratingStyle" class="editor-select">
              <option value="stars" ${(group.ratingStyle || 'stars') === 'stars' ? 'selected' : ''}>★ Sterne</option>
              <option value="dots" ${group.ratingStyle === 'dots' ? 'selected' : ''}>● Punkte</option>
              <option value="bar" ${group.ratingStyle === 'bar' ? 'selected' : ''}>▬ Balken</option>
            </select>
          </div>
          ` : ''}

          <div class="editor-field" style="margin-bottom: 0.75rem;">
            <label>Segment-Symbol (Icon):</label>
            <div class="icon-picker-trigger" data-path="groups.${gIdx}.icon" data-value="${group.icon || ''}">
              <span class="selected-icon-preview">
                ${getIcon(group.icon) || '<span style="font-size: 1rem;">Ø</span>'}
              </span>
              <span class="selected-icon-name">${group.icon || 'Kein Symbol'}</span>
            </div>
          </div>

          ${group.type === 'text-block' ? `
          <div class="editor-field">
            <label>Text:</label>
            <textarea data-path="groups.${gIdx}.text" class="editor-textarea" rows="5" placeholder="Ihr Profiltext...">${group.text || ''}</textarea>
          </div>
          ` : `
          <!-- Items list -->
          <div class="group-items-container" data-group-index="${gIdx}">
            ${renderGroupItemsEditor(group, gIdx)}
          </div>
          
          <div class="group-footer">
            <button class="btn-add-item editor-btn editor-btn-secondary" data-group-index="${gIdx}">+ Element Hinzufügen</button>
          </div>
          `}
        </div>
      </div>
    `;
  });

  html += `
    </div>

    <!-- Searchable Icon Picker Modal -->
    <div id="icon-picker-modal" class="json-modal-overlay collapsed">
      <div class="json-modal-content icon-picker-modal-content" style="max-width: 480px; width: 90%;">
        <h3 style="margin-top: 0; color: #ffffff;">Symbol auswählen</h3>
        <input type="text" id="icon-search-input" placeholder="Symbol suchen..." class="editor-input" style="margin-bottom: 1rem; width: 100%; box-sizing: border-box;">
        <div id="icons-grid-container" class="icons-grid-container" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; max-height: 250px; overflow-y: auto; padding: 0.5rem; background-color: #0f172a; border-radius: 0.375rem; border: 1px solid #334155;">
          <!-- Generated dynamically -->
        </div>
        <div class="modal-buttons" style="margin-top: 1rem; display: flex; justify-content: flex-end; gap: 0.5rem;">
          <button id="btn-clear-selected-icon" class="editor-btn editor-btn-secondary" style="background-color: #7f1d1d; color: white;">Symbol entfernen</button>
          <button id="btn-close-icon-picker" class="editor-btn editor-btn-secondary">Abbrechen</button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  // Bind Event Listeners
  bindEditorEvents(data, container, onUpdate, onReorderOrStateChange);
}

function renderGroupItemsEditor(group, gIdx) {
  if (!group.items || group.items.length === 0) {
    return `<div class="no-items-placeholder">Keine Elemente vorhanden</div>`;
  }

  let html = '';
  const RATING_LABELS = ['', 'Anfänger', 'Grundkenntnisse', 'Fortgeschritten', 'Sehr gut', 'Experte'];

  group.items.forEach((item, iIdx) => {
    const isCollapsed = item.collapsed !== false;
    const displayTitle = getChoiceTitle(item, group.type, iIdx);

    html += `
      <div class="editor-item-card" data-item-index="${iIdx}" data-group-index="${gIdx}" draggable="false">
        <div class="item-card-header item-header-clickable" data-group-index="${gIdx}" data-item-index="${iIdx}" style="cursor: pointer;">
          <div class="item-title-wrapper">
            <span class="drag-handle" title="Verschieben">⠿</span>
            <span class="btn-toggle-item-collapse">
              ${isCollapsed ? '▸' : '▾'}
            </span>
            <span class="item-title">${displayTitle}</span>
          </div>
          <div class="item-header-actions">
            <button class="btn-item-up" data-group-index="${gIdx}" data-item-index="${iIdx}">▲</button>
            <button class="btn-item-down" data-group-index="${gIdx}" data-item-index="${iIdx}">▼</button>
            <button class="btn-item-delete text-danger" data-group-index="${gIdx}" data-item-index="${iIdx}">✕</button>
          </div>
        </div>

        <div class="item-card-body ${isCollapsed ? 'collapsed' : ''}">
          ${renderItemFields(group.type, gIdx, iIdx, item)}
        </div>
      </div>
    `;
  });

  return html;
}

function getChoiceTitle(item, type, index) {
  if (type === 'hobbies' || type === 'tag-cloud' || type === 'two-column-list') {
    const name = typeof item === 'object' ? item.name : item;
    return name || `Eintrag #${index + 1}`;
  }
  if (type === 'personal-info') return item.label || `Feld #${index + 1}`;
  if (type === 'skills' || type === 'languages') return item.name || `Eintrag #${index + 1}`;
  if (type === 'timeline') return item.title || `Eintrag #${index + 1}`;
  if (type === 'certificates') return item.title || `Zertifikat #${index + 1}`;
  if (type === 'references') return item.name || `Referenz #${index + 1}`;
  return `Element #${index + 1}`;
}

const RATING_LABELS = ['', 'Anfänger', 'Grundkenntnisse', 'Fortgeschritten', 'Sehr gut', 'Experte'];

function renderItemFields(type, gIdx, iIdx, item) {
  if (type === 'personal-info') {
    return `
      <div class="editor-field">
        <label>Beschriftung (z.B. Adresse):</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.label" value="${item.label || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Wert:</label>
        <textarea data-path="groups.${gIdx}.items.${iIdx}.value" class="editor-textarea">${item.value || ''}</textarea>
      </div>
      <div class="editor-field">
        <label>Symbol (Icon):</label>
        <div class="icon-picker-trigger" data-path="groups.${gIdx}.items.${iIdx}.icon" data-value="${item.icon || ''}">
          <span class="selected-icon-preview">
            ${getIcon(item.icon) || '<span style="font-size: 1rem;">Ø</span>'}
          </span>
          <span class="selected-icon-name">${item.icon || 'Kein Symbol'}</span>
        </div>
      </div>
      <div class="editor-field">
        <label>Verlinkungs-URL (Optional):</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.url" value="${item.url || ''}" class="editor-input">
      </div>
    `;
  }
  if (type === 'skills' || type === 'languages') {
    const ratingVal = item.rating || 1;
    return `
      <div class="editor-field">
        <label>Bezeichnung:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.name" value="${item.name || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Niveau: <span class="rating-level-label" id="rating-label-${gIdx}-${iIdx}">${RATING_LABELS[ratingVal] || ''}</span></label>
        <input type="range" min="1" max="5" step="1"
          data-path="groups.${gIdx}.items.${iIdx}.rating"
          value="${ratingVal}"
          class="editor-range"
          data-rating-label-id="rating-label-${gIdx}-${iIdx}"
          oninput="document.getElementById('rating-label-${gIdx}-${iIdx}').textContent = ['','Anfänger','Grundkenntnisse','Fortgeschritten','Sehr gut','Experte'][this.value] || ''">
      </div>
    `;
  }
  if (type === 'hobbies' || type === 'tag-cloud') {
    const name = typeof item === 'object' ? item.name : item;
    return `
      <div class="editor-field">
        <label>Bezeichnung:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.name" value="${name || ''}" class="editor-input">
      </div>
    `;
  }
  if (type === 'two-column-list') {
    const name = typeof item === 'object' ? item.name : item;
    const description = typeof item === 'object' ? item.description : '';
    return `
      <div class="editor-field">
        <label>Titel:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.name" value="${name || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Beschreibung / Wert:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.description" value="${description || ''}" class="editor-input">
      </div>
    `;
  }
  if (type === 'timeline') {
    return `
      <div class="editor-field">
        <label>Zeitraum (z.B. Apr 2024 - Aug 2024):</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.period" value="${item.period || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Titel:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.title" value="${item.title || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Untertitel:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.subtitle" value="${item.subtitle || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Details / Beschreibung:</label>
        <textarea data-path="groups.${gIdx}.items.${iIdx}.details" class="editor-textarea">${item.details || ''}</textarea>
      </div>
    `;
  }
  if (type === 'certificates') {
    return `
      <div class="editor-field">
        <label>Titel:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.title" value="${item.title || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Aussteller:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.issuer" value="${item.issuer || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Datum:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.date" value="${item.date || ''}" class="editor-input" placeholder="z.B. Jan 2024">
      </div>
      <div class="editor-field">
        <label>URL (Optional):</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.url" value="${item.url || ''}" class="editor-input">
      </div>
    `;
  }
  if (type === 'references') {
    return `
      <div class="editor-field">
        <label>Name:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.name" value="${item.name || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Position / Rolle:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.role" value="${item.role || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Unternehmen:</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.company" value="${item.company || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>E-Mail (Optional):</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.email" value="${item.email || ''}" class="editor-input">
      </div>
      <div class="editor-field">
        <label>Telefon (Optional):</label>
        <input type="text" data-path="groups.${gIdx}.items.${iIdx}.phone" value="${item.phone || ''}" class="editor-input">
      </div>
    `;
  }
  return '';
}

function bindEditorEvents(data, container, onUpdate, onReorderOrStateChange) {
  // 1. Inputs Real-Time Data Binding
  container.querySelectorAll('[data-path]').forEach(input => {
    const handleChange = (e) => {
      const path = e.target.dataset.path;
      let val = e.target.value;
      if (e.target.type === 'number') {
        val = parseFloat(val) || 0;
      } else if (e.target.type === 'range') {
        val = parseFloat(val);
      }
      
      setValueByPath(data, path, val);
      onUpdate();

      // Fix scale slider: update label by data-attribute instead of previousElementSibling
      if (input.classList.contains('group-scale-slider')) {
        const gIdx = input.dataset.groupIndex;
        const label = container.querySelector(`[data-scale-label="${gIdx}"]`);
        if (label) label.textContent = `Schriftgröße Segment (${val}px):`;
      }
    };

    input.addEventListener('input', handleChange);
    input.addEventListener('change', handleChange);
  });

  // 2. Collapse Toggles (Header mousedown target)
  container.querySelectorAll('.group-header-clickable').forEach(header => {
    header.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return; // Only left click
      if (e.target.closest('.group-header-actions')) return;
      if (e.target.closest('.group-drag-handle')) return; // Ignore drag handle so it doesn't toggle collapse
      
      const gIdx = parseInt(header.dataset.groupIndex, 10);
      // Use the same `!== false` convention as the renderer so undefined is treated as collapsed
      const currentlyCollapsed = data.groups[gIdx].collapsed !== false;
      data.groups[gIdx].collapsed = !currentlyCollapsed;
      onReorderOrStateChange();
    });
  });

  // 2a. Group Drag Handle Mouse listeners to dynamically enable/disable HTML5 draggable
  container.querySelectorAll('.group-drag-handle').forEach(handle => {
    handle.addEventListener('mousedown', () => {
      const card = handle.closest('.editor-group-card');
      if (card) {
        card.setAttribute('draggable', 'true');
      }
    });
    const disableDrag = () => {
      container.querySelectorAll('.editor-group-card').forEach(card => {
        card.setAttribute('draggable', 'false');
      });
    };
    handle.addEventListener('mouseup', disableDrag);
    handle.addEventListener('mouseleave', disableDrag);
  });

  container.querySelectorAll('.item-header-clickable').forEach(header => {
    header.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return; // Only left click
      if (e.target.closest('.item-header-actions')) return;
      if (e.target.closest('.drag-handle')) return; // Do not toggle collapse when clicking drag-handle
      
      const gIdx = parseInt(header.dataset.groupIndex, 10);
      const iIdx = parseInt(header.dataset.itemIndex, 10);
      const currentlyCollapsed = data.groups[gIdx].items[iIdx].collapsed !== false;
      data.groups[gIdx].items[iIdx].collapsed = !currentlyCollapsed;
      onReorderOrStateChange();
    });
  });

  // 2b. Drag Handle Mouse listeners to dynamically enable/disable HTML5 draggable
  container.querySelectorAll('.drag-handle').forEach(handle => {
    handle.addEventListener('mousedown', () => {
      const card = handle.closest('.editor-item-card');
      if (card) {
        card.setAttribute('draggable', 'true');
      }
    });
    const disableDrag = () => {
      container.querySelectorAll('.editor-item-card').forEach(card => {
        card.setAttribute('draggable', 'false');
      });
    };
    handle.addEventListener('mouseup', disableDrag);
    handle.addEventListener('mouseleave', disableDrag);
  });

  // 3. Profile Photo Upload Handler
  const btnUploadPhoto = container.querySelector('#btn-upload-photo');
  const photoFilePicker = container.querySelector('#photo-file-picker');
  if (btnUploadPhoto && photoFilePicker) {
    btnUploadPhoto.addEventListener('click', () => {
      photoFilePicker.click();
    });

    photoFilePicker.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        data.personal.photo = evt.target.result; // Base64 data URL
        onReorderOrStateChange();
      };
      reader.readAsDataURL(file);
    });
  }

  const btnClearPhoto = container.querySelector('#btn-clear-photo');
  if (btnClearPhoto) {
    btnClearPhoto.addEventListener('click', () => {
      data.personal.photo = '';
      onReorderOrStateChange();
    });
  }

  // 3b. Accent Color Clear
  const btnClearAccent = container.querySelector('#btn-clear-accent');
  if (btnClearAccent) {
    btnClearAccent.addEventListener('click', () => {
      data.personal.accentColor = '';
      onReorderOrStateChange();
    });
  }

  // 3c. Visibility Toggle
  container.querySelectorAll('.btn-group-visibility').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      data.groups[gIdx].visible = data.groups[gIdx].visible === false ? true : false;
      onReorderOrStateChange();
    });
  });

  // 3d. Inline Group Rename
  container.querySelectorAll('.btn-group-rename').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      const titleSpan = container.querySelector(`#group-title-display-${gIdx}`);
      if (!titleSpan || titleSpan.querySelector('input')) return;
      const currentTitle = data.groups[gIdx].title || '';
      titleSpan.innerHTML = `<input type="text" class="inline-rename-input" value="${currentTitle}" style="font-size:0.8rem;padding:0.1rem 0.3rem;border-radius:0.25rem;border:1px solid #6366f1;background:#1e293b;color:#f1f5f9;width:8rem;">`;
      const inp = titleSpan.querySelector('input');
      inp.focus();
      inp.select();
      const commit = () => {
        const newTitle = inp.value.trim();
        if (newTitle) data.groups[gIdx].title = newTitle;
        onReorderOrStateChange();
      };
      inp.addEventListener('blur', commit);
      inp.addEventListener('keydown', (ke) => { if (ke.key === 'Enter') { ke.preventDefault(); inp.blur(); } });
    });
  });

  // 3e. Drag-and-drop for items
  container.querySelectorAll('.group-items-container').forEach(container2 => {
    let dragSrcEl = null;
    container2.addEventListener('dragstart', (e) => {
      dragSrcEl = e.target.closest('.editor-item-card');
      if (!dragSrcEl) return;
      e.dataTransfer.effectAllowed = 'move';
      dragSrcEl.style.opacity = '0.4';
    });
    container2.addEventListener('dragend', () => {
      container2.querySelectorAll('.editor-item-card').forEach(el => {
        el.style.opacity = '';
        el.classList.remove('drag-over');
        el.setAttribute('draggable', 'false');
      });
    });
    container2.addEventListener('dragover', (e) => {
      e.preventDefault();
      const target = e.target.closest('.editor-item-card');
      if (target && target !== dragSrcEl) {
        container2.querySelectorAll('.editor-item-card').forEach(el => el.classList.remove('drag-over'));
        target.classList.add('drag-over');
      }
    });
    container2.addEventListener('drop', (e) => {
      e.preventDefault();
      const target = e.target.closest('.editor-item-card');
      if (!target || !dragSrcEl || target === dragSrcEl) return;
      const gIdx = parseInt(container2.dataset.groupIndex, 10);
      const items = data.groups[gIdx].items;
      const fromIdx = parseInt(dragSrcEl.dataset.itemIndex, 10);
      const toIdx = parseInt(target.dataset.itemIndex, 10);
      const [moved] = items.splice(fromIdx, 1);
      items.splice(toIdx, 0, moved);
      onReorderOrStateChange();
    });
  });

  // 4. Searchable Icon Picker Modal Actions
  let activeIconPath = null;
  const iconPickerModal = container.querySelector('#icon-picker-modal');
  const iconSearchInput = container.querySelector('#icon-search-input');
  const iconsGridContainer = container.querySelector('#icons-grid-container');
  const btnCloseIconPicker = container.querySelector('#btn-close-icon-picker');
  const btnClearSelectedIcon = container.querySelector('#btn-clear-selected-icon');

  function renderIconPickerGrid(filterText = '') {
    if (!iconsGridContainer) return;
    
    const query = filterText.toLowerCase().trim();
    const filteredKeys = ALL_ICON_KEYS.filter(key => key.includes(query));
    
    iconsGridContainer.innerHTML = filteredKeys.map(key => `
      <div class="icon-grid-item" data-icon-key="${key}">
        ${getIcon(key)}
        <span>${key}</span>
      </div>
    `).join('');

    // Attach click listeners to grid items
    iconsGridContainer.querySelectorAll('.icon-grid-item').forEach(item => {
      item.addEventListener('click', () => {
        const selectedKey = item.dataset.iconKey;
        selectIconAndClose(selectedKey);
      });
    });
  }

  function selectIconAndClose(selectedKey) {
    if (!activeIconPath) return;

    if (activeIconPath === 'new-group.icon') {
      const newGroupTrigger = container.querySelector('#new-group-icon-trigger');
      if (newGroupTrigger) {
        newGroupTrigger.dataset.value = selectedKey;
        const preview = newGroupTrigger.querySelector('.selected-icon-preview');
        const nameSpan = newGroupTrigger.querySelector('.selected-icon-name');
        if (preview) {
          preview.innerHTML = selectedKey ? getIcon(selectedKey) : '<span style="font-size: 1rem;">Ø</span>';
        }
        if (nameSpan) {
          nameSpan.textContent = selectedKey || 'Kein Symbol';
        }
      }
    } else {
      setValueByPath(data, activeIconPath, selectedKey);
      onReorderOrStateChange();
    }
    
    closeIconPicker();
  }

  function closeIconPicker() {
    if (iconPickerModal) {
      iconPickerModal.classList.add('collapsed');
    }
    activeIconPath = null;
    if (iconSearchInput) iconSearchInput.value = '';
  }

  // Bind trigger click listeners
  container.querySelectorAll('.icon-picker-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      activeIconPath = trigger.dataset.path;
      if (iconPickerModal) {
        iconPickerModal.classList.remove('collapsed');
        renderIconPickerGrid('');
        if (iconSearchInput) {
          iconSearchInput.value = '';
          iconSearchInput.focus();
        }
      }
    });
  });

  if (iconSearchInput) {
    iconSearchInput.addEventListener('input', (e) => {
      renderIconPickerGrid(e.target.value);
    });
  }

  if (btnCloseIconPicker) {
    btnCloseIconPicker.addEventListener('click', closeIconPicker);
  }

  if (btnClearSelectedIcon) {
    btnClearSelectedIcon.addEventListener('click', () => {
      selectIconAndClose('');
    });
  }

  if (iconPickerModal) {
    iconPickerModal.addEventListener('click', (e) => {
      if (e.target === iconPickerModal) {
        closeIconPicker();
      }
    });
  }

  // 5. Group Drag-and-drop & Action Buttons (Delete, Column Placement)
  container.querySelectorAll('.editor-groups-list').forEach(groupsContainer => {
    let dragSrcGroup = null;
    groupsContainer.addEventListener('dragstart', (e) => {
      dragSrcGroup = e.target.closest('.editor-group-card');
      if (!dragSrcGroup) return;
      e.dataTransfer.effectAllowed = 'move';
      dragSrcGroup.style.opacity = '0.4';
    });
    groupsContainer.addEventListener('dragend', () => {
      groupsContainer.querySelectorAll('.editor-group-card').forEach(el => {
        el.style.opacity = '';
        el.classList.remove('drag-over');
        el.setAttribute('draggable', 'false');
      });
    });
    groupsContainer.addEventListener('dragover', (e) => {
      e.preventDefault();
      const target = e.target.closest('.editor-group-card');
      if (target && target !== dragSrcGroup) {
        groupsContainer.querySelectorAll('.editor-group-card').forEach(el => el.classList.remove('drag-over'));
        target.classList.add('drag-over');
      }
    });
    groupsContainer.addEventListener('drop', (e) => {
      e.preventDefault();
      const target = e.target.closest('.editor-group-card');
      if (!target || !dragSrcGroup || target === dragSrcGroup) return;
      const fromIdx = parseInt(dragSrcGroup.dataset.groupIndex, 10);
      const toIdx = parseInt(target.dataset.groupIndex, 10);
      const [moved] = data.groups.splice(fromIdx, 1);
      data.groups.splice(toIdx, 0, moved);
      data.groups.forEach((g, idx) => g.order = idx + 1);
      onReorderOrStateChange();
    });
  });

  container.querySelectorAll('.btn-group-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      if (confirm(`Möchten Sie das Segment "${data.groups[gIdx].title || ''}" wirklich löschen?`)) {
        data.groups.splice(gIdx, 1);
        data.groups.forEach((g, idx) => g.order = idx + 1);
        onReorderOrStateChange();
      }
    });
  });

  container.querySelectorAll('.btn-group-column').forEach(btn => {
    btn.addEventListener('click', () => {
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      const col = btn.dataset.column;
      data.groups[gIdx].column = col;
      onReorderOrStateChange();
    });
  });

  // 6. Item Action Buttons (Up, Down, Delete, Add Item)
  container.querySelectorAll('.btn-item-up').forEach(btn => {
    btn.addEventListener('click', () => {
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      const iIdx = parseInt(btn.dataset.itemIndex, 10);
      if (iIdx > 0) {
        const items = data.groups[gIdx].items;
        const temp = items[iIdx];
        items[iIdx] = items[iIdx - 1];
        items[iIdx - 1] = temp;
        onReorderOrStateChange();
      }
    });
  });

  container.querySelectorAll('.btn-item-down').forEach(btn => {
    btn.addEventListener('click', () => {
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      const iIdx = parseInt(btn.dataset.itemIndex, 10);
      const items = data.groups[gIdx].items;
      if (iIdx < items.length - 1) {
        const temp = items[iIdx];
        items[iIdx] = items[iIdx + 1];
        items[iIdx + 1] = temp;
        onReorderOrStateChange();
      }
    });
  });

  container.querySelectorAll('.btn-item-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      const iIdx = parseInt(btn.dataset.itemIndex, 10);
      data.groups[gIdx].items.splice(iIdx, 1);
      onReorderOrStateChange();
    });
  });

  container.querySelectorAll('.btn-add-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const gIdx = parseInt(btn.dataset.groupIndex, 10);
      const group = data.groups[gIdx];
      let newItem;
      if (group.type === 'timeline') {
        newItem = { period: '', title: '', subtitle: '', details: '', collapsed: false };
      } else if (group.type === 'skills' || group.type === 'languages') {
        newItem = { name: '', rating: 3, collapsed: false };
      } else if (group.type === 'hobbies' || group.type === 'tag-cloud' || group.type === 'two-column-list') {
        newItem = { name: '', description: '', collapsed: false };
      } else if (group.type === 'personal-info') {
        newItem = { label: '', value: '', icon: 'user', url: '', collapsed: false };
      } else if (group.type === 'certificates') {
        newItem = { title: '', issuer: '', date: '', url: '', collapsed: false };
      } else if (group.type === 'references') {
        newItem = { name: '', role: '', company: '', email: '', phone: '', collapsed: false };
      }
      if (newItem !== undefined) {
        group.items.push(newItem);
        group.collapsed = false;
        onReorderOrStateChange();
      }
    });
  });

  // 7. Create Group Button
  const btnCreateGroup = container.querySelector('#btn-create-group');
  if (btnCreateGroup) {
    btnCreateGroup.addEventListener('click', () => {
      const titleInput = container.querySelector('#new-group-title');
      const typeSelect = container.querySelector('#new-group-type');
      const newGroupIconTrigger = container.querySelector('#new-group-icon-trigger');
      
      if (titleInput && typeSelect && titleInput.value.trim()) {
        const selectedIcon = newGroupIconTrigger ? newGroupIconTrigger.dataset.value : '';
        const newGroup = {
          id: 'group-' + Date.now(),
          title: titleInput.value.trim(),
          type: typeSelect.value,
          icon: selectedIcon,
          column: 'left',
          order: data.groups.length + 1,
          scale: 9,
          collapsed: false,
          items: []
        };
        data.groups.push(newGroup);
        titleInput.value = '';
        if (newGroupIconTrigger) {
          newGroupIconTrigger.dataset.value = '';
          const preview = newGroupIconTrigger.querySelector('.selected-icon-preview');
          const nameSpan = newGroupIconTrigger.querySelector('.selected-icon-name');
          if (preview) preview.innerHTML = '<span style="font-size: 1rem;">Ø</span>';
          if (nameSpan) nameSpan.textContent = 'Kein Symbol';
        }
        onReorderOrStateChange();
      } else {
        alert('Bitte geben Sie einen Namen für das neue Segment ein.');
      }
    });
  }

  // 8. Direct .cv File Import & Export & Reset
  const btnExport = container.querySelector('#btn-export-cv');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const cvStr = JSON.stringify(data, null, 2);
      const blob = new Blob([cvStr], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'lebenslauf.cv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  const btnImport = container.querySelector('#btn-import-cv');
  const filePicker = container.querySelector('#cv-file-picker');
  if (btnImport && filePicker) {
    btnImport.addEventListener('click', () => {
      filePicker.click();
    });

    filePicker.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const parsed = JSON.parse(evt.target.result);
          if (!parsed.personal || !parsed.groups || !Array.isArray(parsed.groups)) {
            throw new Error('Ungültiges CV-Dateiformat. Die Datei muss "personal" und "groups" enthalten.');
          }
          data.personal = parsed.personal;
          data.groups = parsed.groups;
          // Reset file picker
          filePicker.value = '';
          onReorderOrStateChange();
        } catch (err) {
          alert('Fehler beim Laden der .cv Datei: ' + err.message);
        }
      };
      reader.readAsText(file);
    });
  }

  const btnReset = container.querySelector('#btn-reset-cv');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Möchten Sie wirklich alle Änderungen verwerfen und auf die Standard-Daten zurücksetzen?')) {
        localStorage.removeItem('cv-data-draft');
        window.location.reload();
      }
    });
  }
}
