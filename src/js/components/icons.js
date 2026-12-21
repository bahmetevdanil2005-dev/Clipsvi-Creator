const names = {
  projects: 'folder-kanban',
  library: 'library',
  create: 'plus',
  news: 'newspaper',
  settings: 'settings'
};

export function icon(name) {
  const iconName = names[name];
  return iconName ? `<i data-lucide="${iconName}" aria-hidden="true"></i>` : '';
}

export function refreshIcons(root = document) {
  if (window.lucide) window.lucide.createIcons({ root, attrs: { 'stroke-width': 1.8 } });
}