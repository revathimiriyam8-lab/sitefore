export interface CommandPaletteItem {
  id: string;
  label: string;
  category: 'File' | 'Edit' | 'View' | 'Insert' | 'Export';
  shortcut?: string;
  keywords?: string[];
}

export const DEFAULT_COMMAND_PALETTE_ITEMS: CommandPaletteItem[] = [
  { id: 'save-project', label: 'Save Project', category: 'File', shortcut: 'Ctrl+S', keywords: ['save', 'persist'] },
  { id: 'undo', label: 'Undo Last Change', category: 'Edit', shortcut: 'Ctrl+Z', keywords: ['undo', 'revert'] },
  { id: 'redo', label: 'Redo Last Change', category: 'Edit', shortcut: 'Ctrl+Y', keywords: ['redo'] },
  { id: 'toggle-preview', label: 'Toggle Live Preview', category: 'View', keywords: ['preview', 'iframe'] },
  { id: 'export-zip', label: 'Export Static Website (ZIP)', category: 'Export', keywords: ['download', 'bundle'] },
  { id: 'add-section', label: 'Insert New Section', category: 'Insert', keywords: ['layout', 'block'] },
];

export function filterCommandPaletteItems(
  items: CommandPaletteItem[],
  query: string
): CommandPaletteItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;

  const scored: Array<{ item: CommandPaletteItem; score: number }> = [];
  for (const item of items) {
    const label = item.label.toLowerCase();
    const category = item.category.toLowerCase();
    const keywords = (item.keywords ?? []).join(' ').toLowerCase();

    let score = 0;
    if (label === q) score += 100;
    else if (label.startsWith(q)) score += 60;
    else if (label.includes(q)) score += 40;
    if (category.includes(q)) score += 20;
    if (keywords.includes(q)) score += 15;

    if (score > 0) scored.push({ item, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
    .map((entry) => entry.item);
}
