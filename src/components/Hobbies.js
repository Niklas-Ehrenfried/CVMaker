import { renderSectionHeader } from './icons.js';

export function renderHobbies(group) {
  if (!group || !group.items) return '';
  return `
    <div class="cv-section hobbies-section">
      ${renderSectionHeader(group, '')}
      <ul class="hobbies-list">
        ${group.items.map(hobby => {
          const val = typeof hobby === 'object' ? hobby.name : hobby;
          return `<li>${val || ''}</li>`;
        }).join('')}
      </ul>
    </div>
  `;
}
