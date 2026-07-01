import { getIcon, renderSectionHeader } from './icons.js';

export function renderReferences(group) {
  if (!group) return '';

  const hasItems = group.items && group.items.length > 0;

  return `
    <div class="cv-section references-section" id="section-${group.id}">
      ${renderSectionHeader(group, 'user')}
      ${hasItems ? `
        <div class="references-list">
          ${group.items.map(item => `
            <div class="reference-item">
              <p class="reference-name">${item.name || ''}</p>
              ${item.role ? `<p class="reference-role">${item.role}</p>` : ''}
              ${item.company ? `<p class="reference-company">${item.company}</p>` : ''}
              <div class="reference-contacts">
                ${item.email ? `<a href="mailto:${item.email}" class="reference-contact">
                  <span class="reference-contact-icon">${getIcon('mail')}</span>
                  <span>${item.email}</span>
                </a>` : ''}
                ${item.phone ? `<a href="tel:${item.phone}" class="reference-contact">
                  <span class="reference-contact-icon">${getIcon('phone')}</span>
                  <span>${item.phone}</span>
                </a>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      ` : `<p class="references-placeholder">Referenzen auf Anfrage</p>`}
    </div>
  `;
}
