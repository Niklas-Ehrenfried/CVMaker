import { getIcon, renderSectionHeader } from './icons.js';

export function renderPersonalInfo(group) {
  if (!group || !group.items) return '';
  return `
    <div class="cv-section personal-info-section">
      ${renderSectionHeader(group, '')}
      <div class="personal-info-container">
        ${group.items.map(detail => {
          const isLink = !!(detail.url && detail.url.trim());
          const valueHtml = isLink
            ? `<a href="${detail.url}" target="_blank" rel="noopener noreferrer">${detail.value}</a>`
            : (detail.value || '').replace(/\n/g, '<br>');
          
          return `
            <div class="info-item" data-field="${detail.icon || ''}">
              <div class="info-label">
                ${getIcon(detail.icon)}
                <span class="label-text">${detail.label || ''}</span>
              </div>
              <div class="info-value">${valueHtml}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}
