import { renderSectionHeader } from './icons.js';

function renderRating(rating, ratingStyle) {
  const r = rating || 0;
  const style = ratingStyle || 'stars';
  if (style === 'dots') {
    return `<span class="rating-dots" aria-label="${r} von 5">
      <span class="filled-dot">${'●'.repeat(r)}</span><span class="empty-dot">${'○'.repeat(5 - r)}</span>
    </span>`;
  }
  if (style === 'bar') {
    return `<span class="rating-bar-wrapper" aria-label="${r} von 5">
      <span class="rating-bar-fill" style="width: ${(r / 5) * 100}%"></span>
    </span>`;
  }
  // default: stars
  return `<span class="rating-stars" aria-label="${r} von 5 Sternen">
    <span class="filled-star">${'★'.repeat(r)}</span><span class="empty-star">${'★'.repeat(5 - r)}</span>
  </span>`;
}

export function renderSkills(group) {
  if (!group || !group.items) return '';
  return `
    <div class="cv-section skills-section">
      ${renderSectionHeader(group, '')}
      <div class="skills-list rating-container">
        ${group.items.map(skill => `
          <div class="rating-item">
            <span class="rating-name">${skill.name || ''}</span>
            ${renderRating(skill.rating, group.ratingStyle)}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
