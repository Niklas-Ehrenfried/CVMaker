import { renderSectionHeader } from './icons.js';

export function renderTimeline(group) {
  if (!group || !group.items || group.items.length === 0) {
    return '';
  }

  return `
    <div class="cv-section timeline-section" id="section-${group.id}">
      ${renderSectionHeader(group, 'briefcase')}
      
      <div class="timeline-container">
        ${group.items.map(item => `
          <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-grid">
              <span class="timeline-period">${item.period || ''}</span>
              <div class="timeline-content">
                <h4 class="timeline-job-title">${item.title || ''}</h4>
                ${item.subtitle ? `<p class="timeline-subtitle">${item.subtitle}</p>` : ''}
                ${item.details ? `<p class="timeline-details">${item.details}</p>` : ''}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
