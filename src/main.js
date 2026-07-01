import { renderPersonalInfo } from './components/PersonalInfo.js';
import { renderSkills } from './components/Skills.js';
import { renderLanguages } from './components/Languages.js';
import { renderHobbies } from './components/Hobbies.js';
import { renderTimeline } from './components/Timeline.js';
import { renderTextBlock } from './components/TextBlock.js';
import { renderTagCloud } from './components/TagCloud.js';
import { renderCertificates } from './components/Certificates.js';
import { renderReferences } from './components/References.js';
import { renderTwoColumnList } from './components/TwoColumnList.js';
import { renderEditor } from './components/Editor.js';

// Dispatch a group to its renderer
function renderGroup(group) {
  if (group.type === 'personal-info') return renderPersonalInfo(group);
  if (group.type === 'skills') return renderSkills(group);
  if (group.type === 'languages') return renderLanguages(group);
  if (group.type === 'hobbies') return renderHobbies(group);
  if (group.type === 'timeline') return renderTimeline(group);
  if (group.type === 'text-block') return renderTextBlock(group);
  if (group.type === 'tag-cloud') return renderTagCloud(group);
  if (group.type === 'certificates') return renderCertificates(group);
  if (group.type === 'references') return renderReferences(group);
  if (group.type === 'two-column-list') return renderTwoColumnList(group);
  return '';
}

// Renders the groups placed in a column, sorted by their order sequence
function renderColumnGroups(data, columnKey, excludeIds = []) {
  const columnGroups = data.groups
    .filter(g => g.column === columnKey && !excludeIds.includes(g.id) && g.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  return columnGroups.map(group => `
    <div class="cv-section-wrapper" style="font-size: ${group.scale || 9}px;">
      ${renderGroup(group)}
    </div>
  `).join('');
}

// Summary block used by all themes
function renderSummaryBlock(data) {
  if (!data.personal.summary || !data.personal.summary.trim()) return '';
  return `<div class="candidate-summary">${data.personal.summary.replace(/\n/g, '<br>')}</div>`;
}

// Layout 1: Navy Timeline (Original concept)
function renderNavyTimeline(data) {
  const leftHTML = renderColumnGroups(data, 'left');
  const rightHTML = renderColumnGroups(data, 'right');

  return `
    <div class="cv-page layout-navy-timeline">
      <aside class="sidebar">
        <div class="profile-photo-container">
          <img src="${data.personal.photo}" alt="${data.personal.name}" class="profile-photo" onerror="this.src='https://placehold.co/150x150/323f4f/ffffff?text=FOTO'">
        </div>
        ${leftHTML}
      </aside>
      
      <main class="main-content">
        <header class="main-header">
          <h1 class="candidate-name">${data.personal.name}</h1>
          ${renderSummaryBlock(data)}
        </header>
        ${rightHTML}
      </main>
    </div>
  `;
}

// Layout 2: Modern Minimalist
function renderModernMinimalist(data) {
  const personalInfoGroup = data.groups.find(g => g.id === 'personal-info');
  const renderInHeader = personalInfoGroup && personalInfoGroup.column === 'left';
  const excludeIds = renderInHeader ? ['personal-info'] : [];

  const leftHTML = renderColumnGroups(data, 'left', excludeIds);
  const rightHTML = renderColumnGroups(data, 'right');

  const headerInfoHTML = renderInHeader 
    ? `<div class="cv-section-wrapper" style="font-size: ${personalInfoGroup.scale || 9}px;">${renderPersonalInfo(personalInfoGroup)}</div>`
    : '';

  return `
    <div class="cv-page layout-modern-minimalist">
      <header class="header-area">
        <img src="${data.personal.photo}" alt="${data.personal.name}" class="profile-photo" onerror="this.src='https://placehold.co/150x150/6366f1/ffffff?text=FOTO'">
        <div class="header-text-container">
          <h1 class="candidate-name">${data.personal.name}</h1>
          ${renderSummaryBlock(data)}
          ${headerInfoHTML}
        </div>
      </header>
      
      <div class="content-grid">
        <div class="main-column">
          ${leftHTML}
        </div>
        <div class="sidebar-column">
          ${rightHTML}
        </div>
      </div>
    </div>
  `;
}

// Layout 3: Classic Editorial (ATS Friendly / Executive)
function renderClassicEditorial(data) {
  const personalInfoGroup = data.groups.find(g => g.id === 'personal-info');
  const renderInHeader = personalInfoGroup && personalInfoGroup.column === 'left';
  const excludeIds = renderInHeader ? ['personal-info'] : [];

  const leftHTML = renderColumnGroups(data, 'left', excludeIds);
  const rightHTML = renderColumnGroups(data, 'right');

  const headerInfoHTML = renderInHeader 
    ? `<div class="cv-section-wrapper" style="font-size: ${personalInfoGroup.scale || 9}px;">${renderPersonalInfo(personalInfoGroup)}</div>`
    : '';

  return `
    <div class="cv-page layout-classic-editorial">
      <header class="header-area">
        <div class="header-text-container">
          <h1 class="candidate-name">${data.personal.name}</h1>
          ${renderSummaryBlock(data)}
          ${headerInfoHTML}
        </div>
        <img src="${data.personal.photo}" alt="${data.personal.name}" class="profile-photo" onerror="this.src='https://placehold.co/150x150/7f1d1d/ffffff?text=FOTO'">
      </header>
      
      <div class="content-grid">
        <div class="main-column">
          ${leftHTML}
        </div>
        <div class="sidebar-column">
          ${rightHTML}
        </div>
      </div>
    </div>
  `;
}

// Apply accent color as CSS custom property on the cv-page element
function applyAccentColor(data) {
  const page = document.querySelector('.cv-page');
  if (!page) return;
  if (data.personal.accentColor && data.personal.accentColor.trim()) {
    page.style.setProperty('--cv-accent', data.personal.accentColor);
  } else {
    page.style.removeProperty('--cv-accent');
  }
}

// Dynamic height adjustment to fit exact A4 page multiples
export function adjustPageHeight() {
  requestAnimationFrame(() => {
    const page = document.querySelector('.cv-page');
    if (!page) return;

    const dummy = document.createElement('div');
    dummy.style.height = '297mm';
    dummy.style.position = 'absolute';
    dummy.style.visibility = 'hidden';
    document.body.appendChild(dummy);
    const singlePageHeight = dummy.getBoundingClientRect().height;
    document.body.removeChild(dummy);

    if (singlePageHeight <= 0) return;

    page.style.height = 'auto';
    page.style.minHeight = '0px';
    const naturalHeight = page.scrollHeight;
    page.style.minHeight = '297mm';

    const numPages = Math.ceil((naturalHeight - 2) / singlePageHeight) || 1;
    page.style.height = `${numPages * singlePageHeight}px`;

    page.querySelectorAll('.page-divider').forEach(el => el.remove());
    for (let i = 1; i < numPages; i++) {
      const divider = document.createElement('div');
      divider.className = 'page-divider';
      divider.style.top = `${i * singlePageHeight}px`;
      page.appendChild(divider);
    }
  });
}

// Zoom-to-fit: scale all groups so content fits exactly 1 A4 page
function zoomToFit(data, onReorderOrStateChange) {
  const page = document.querySelector('.cv-page');
  if (!page) return;

  const dummy = document.createElement('div');
  dummy.style.height = '297mm';
  dummy.style.position = 'absolute';
  dummy.style.visibility = 'hidden';
  document.body.appendChild(dummy);
  const singlePageHeight = dummy.getBoundingClientRect().height;
  document.body.removeChild(dummy);

  if (singlePageHeight <= 0) return;

  page.style.height = 'auto';
  page.style.minHeight = '0px';
  const naturalHeight = page.scrollHeight;
  page.style.minHeight = '297mm';

  if (naturalHeight <= 0) return;

  const scaleFactor = singlePageHeight / naturalHeight;
  if (scaleFactor >= 0.99) return; // already fits

  data.groups.forEach(g => {
    const current = g.scale || 9;
    const newScale = Math.max(5, Math.min(14, parseFloat((current * scaleFactor).toFixed(1))));
    g.scale = newScale;
  });

  onReorderOrStateChange();
}

// Data fetching helper — checks localStorage draft first
async function getCVData() {
  let base;
  if (window.cvData) {
    base = window.cvData;
  } else {
    const response = await fetch('./cv_data.json');
    base = await response.json();
  }

  try {
    const draft = localStorage.getItem('cv-data-draft');
    if (draft) {
      const parsed = JSON.parse(draft);
      if (parsed && parsed.personal && parsed.groups) {
        return parsed;
      }
    }
  } catch (_) { /* ignore corrupt drafts */ }

  return base;
}

const themes = {
  'navy-timeline': { renderer: renderNavyTimeline },
  'modern-minimalist': { renderer: renderModernMinimalist },
  'classic-editorial': { renderer: renderClassicEditorial }
};

export async function initCV() {
  try {
    const data = await getCVData();
    window.cvData = data;
    
    const root = document.getElementById('cv-root');
    const editorPanel = document.getElementById('editor-panel');
    const themeSelector = document.getElementById('theme-select');
    
    function renderCV() {
      const themeKey = themeSelector ? themeSelector.value : 'navy-timeline';
      const theme = themes[themeKey] || themes['navy-timeline'];
      root.innerHTML = theme.renderer(data);
      applyAccentColor(data);
    }

    function saveDraft() {
      try {
        localStorage.setItem('cv-data-draft', JSON.stringify(data));
      } catch (_) { /* storage full */ }
    }

    function onUpdate() {
      saveDraft();
      renderCV();
      adjustPageHeight();
    }

    function onReorderOrStateChange() {
      saveDraft();
      renderCV();
      adjustPageHeight();
      renderEditor(data, editorPanel, onUpdate, onReorderOrStateChange);
    }
    
    if (themeSelector) {
      themeSelector.addEventListener('change', (e) => {
        localStorage.setItem('cv-theme', e.target.value);
        renderCV();
        adjustPageHeight();
      });
    }

    const printBtn = document.getElementById('btn-print-pdf');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    const zoomBtn = document.getElementById('btn-zoom-fit');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', () => zoomToFit(data, onReorderOrStateChange));
    }
    
    window.addEventListener('resize', adjustPageHeight);
    
    const savedTheme = localStorage.getItem('cv-theme') || 'navy-timeline';
    if (themeSelector) themeSelector.value = savedTheme;
    
    renderCV();
    adjustPageHeight();
    renderEditor(data, editorPanel, onUpdate, onReorderOrStateChange);
    
    window.addEventListener('load', adjustPageHeight);
    
  } catch (error) {
    console.error('Failed to load CV data:', error);
  }
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initCV);
  } else {
    initCV();
  }
}
