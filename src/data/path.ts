/**
 * Graph A · "my path", drawn in Radwa's sketch style.
 * Nodes are dated facts from the resume. Arrows mean "then" (chronological order only),
 * never "caused".
 * kind: source = a starting point (gold), step = along the way (violet), hub = where it all lands (pink).
 * x / y are positions in a 900 × 480 drawing.
 */
import { settings } from './site';
import { notePage } from './notes';

export type NodeKind = 'source' | 'step' | 'hub';
export interface PathNode {
  id: string; label: string; date: string; kind: NodeKind;
  x: number; y: number; labelSide?: 'left' | 'right' | 'above' | 'below';
  /** where the node links: its details page (/path/<note>/), or a page anchor */
  href: string;
}

export const pathNodes: PathNode[] = [
  { id: 'huawei-cloud', label: 'Huawei ICT · Cloud Platinum', date: '2022–23', kind: 'source', x: 140, y: 140, labelSide: 'above', href: notePage('huawei') },
  { id: 'gdsc-founder', label: 'founded GDSC EELU', date: 'Aug 2023', kind: 'step', x: 300, y: 62, labelSide: 'above', href: notePage('gdsc-eelu') },
  { id: 'google-mentor', label: `Google MENA · ${settings.googleRoleTitle}`, date: 'Mar–Jun 2024', kind: 'step', x: 330, y: 250, labelSide: 'below', href: notePage('google-mentor') },
  { id: 'mena-1', label: '#1 MENA · Global Graduation', date: '2024', kind: 'step', x: 530, y: 104, labelSide: 'above', href: notePage('gdsc-global') },
  { id: 'gdg-wtm', label: 'GDG / WTM Beni Suef lead', date: '2024–25', kind: 'step', x: 760, y: 62, labelSide: 'above', href: notePage('gdg-wtm') },
  { id: 'huawei-computing', label: 'Huawei ICT · Computing Platinum', date: '2024–25', kind: 'step', x: 210, y: 400, labelSide: 'below', href: notePage('huawei') },
  { id: 'ecpc', label: 'ECPC · 4th at university', date: '2024', kind: 'source', x: 500, y: 420, labelSide: 'below', href: notePage('ecpc') },
  { id: 'builds', label: 'builds · 2026', date: 'CogniAdvisor · CVora · RADAR · Quptan', kind: 'hub', x: 610, y: 262, labelSide: 'right', href: '#experiments' },
];

/** [from, to, bend] — bend curves the arrow (0 = straight, ± = which side). */
export const pathEdges: [string, string, number][] = [
  ['huawei-cloud', 'gdsc-founder', 0.12],
  ['huawei-cloud', 'huawei-computing', -0.28],
  ['gdsc-founder', 'google-mentor', 0.22],
  ['google-mentor', 'mena-1', -0.1],
  ['gdsc-founder', 'mena-1', 0.32],
  ['mena-1', 'gdg-wtm', 0.14],
  ['gdg-wtm', 'builds', 0.4],
  ['mena-1', 'builds', -0.12],
  ['huawei-computing', 'builds', 0.18],
  ['ecpc', 'builds', -0.1],
];
