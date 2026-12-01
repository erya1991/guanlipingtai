import { projects } from './projects.mjs';

const svgNamespace = 'http://www.w3.org/2000/svg';

function icon() {
  const svg = document.createElementNS(svgNamespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('d', 'M5 4.5h14v15H5zM8.5 8.5h7M8.5 12h7M8.5 15.5h4');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.6');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

function outwardArrow() {
  const svg = document.createElementNS(svgNamespace, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('d', 'M5 15 15 5M5 5h10v10');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const grid = document.getElementById('project-grid');
for (const project of projects) {
  const card = element('a', 'project-card');
  card.href = `./${project.id}/`;
  card.target = '_blank';
  card.rel = 'noopener noreferrer';
  card.dataset.project = project.id;
  card.setAttribute('aria-label', `${project.name}，在新标签页中打开`);

  const top = element('div', 'card-top');
  const picture = element('span', 'card-icon');
  picture.append(icon());
  top.append(picture, element('h2', 'card-title', project.name));

  const footer = element('div', 'card-footer');
  footer.append(element('span', '', '打开原型'), outwardArrow());
  card.append(top, element('p', 'card-description', project.description), footer);
  grid.append(card);
}
