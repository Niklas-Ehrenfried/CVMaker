import { getIcon, renderSectionHeader } from './icons.js';

export function renderCertificates(group) {
  if (!group || !group.items || group.items.length === 0) return '';
  return `
    <div class="cv-section certificates-section" id="section-${group.id}">
      ${renderSectionHeader(group, 'award')}
      <div class="certificates-list">
        ${group.items.map(item => `
          <div class="certificate-item">
            <div class="certificate-header">
              <div class="certificate-title-row">
                <span class="certificate-title">${item.title || ''}</span>
                ${item.url ? `<a href="${item.url}" target="_blank" rel="noopener noreferrer" class="certificate-link" title="Zertifikat anzeigen">
                  <span class="certificate-link-icon">${getIcon('external-link')}</span>
                </a>` : ''}
              </div>
              ${item.date ? `<span class="certificate-date">${item.date}</span>` : ''}
            </div>
            ${item.issuer ? `<p class="certificate-issuer">${item.issuer}</p>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
