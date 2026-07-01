import { renderSectionHeader } from './icons.js';

export function renderTextBlock(group) {
  if (!group) return '';
  const text = group.text || '';
  return `
    <div class="cv-section text-block-section" id="section-${group.id}">
      ${renderSectionHeader(group, 'file-text')}
      <div class="text-block-content">
        ${text.replace(/\n/g, '<br>')}
      </div>
    </div>
  `;
}
