import { renderSectionHeader } from './icons.js';

export function renderTwoColumnList(group) {
  if (!group || !group.items || group.items.length === 0) return '';
  return `
    <div class="cv-section two-col-list-section" id="section-${group.id}">
      ${renderSectionHeader(group, 'layers')}
      <ul class="two-col-list">
        ${group.items.map(item => {
          const name = typeof item === 'object' ? item.name : item;
          const desc = typeof item === 'object' ? item.description : '';
          return `<li><strong>${name || ''}</strong>${desc ? `: ${desc}` : ''}</li>`;
        }).join('')}
      </ul>
    </div>
  `;
}
