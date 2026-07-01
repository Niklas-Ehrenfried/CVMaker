import { renderSectionHeader } from './icons.js';

export function renderTagCloud(group) {
  if (!group || !group.items || group.items.length === 0) return '';
  return `
    <div class="cv-section tag-cloud-section" id="section-${group.id}">
      ${renderSectionHeader(group, 'hash')}
      <div class="tag-cloud">
        ${group.items.map(tag => {
          const val = typeof tag === 'object' ? tag.name : tag;
          return `<span class="tag-item">${val || ''}</span>`;
        }).join('')}
      </div>
    </div>
  `;
}
