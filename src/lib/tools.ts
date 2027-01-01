import {
  Banknote,
  Binary,
  CaseSensitive,
  Coins,
  FileCode,
  Fingerprint,
  Hash,
  Palette,
  Pilcrow,
  Pipette,
  Ruler,
  TextAlignStart,
  Timer,
} from 'lucide-svelte';
import { type MessageKey, t } from './i18n.svelte';
import type { IconComponent } from './types';

export interface Tool {
  id: string;
  icon: IconComponent;
  /** Icon used by the Soft design. */
  softIcon: IconComponent;
}

export const TOOLS: Tool[] = [
  {
    id: 'currency',
    icon: Banknote,
    softIcon: Coins,
  },
  {
    id: 'color',
    icon: Palette,
    softIcon: Pipette,
  },
  {
    id: 'converter',
    icon: Ruler,
    softIcon: Ruler,
  },
  {
    id: 'guid',
    icon: Fingerprint,
    softIcon: Hash,
  },
  {
    id: 'timer',
    icon: Timer,
    softIcon: Timer,
  },
  {
    id: 'counter',
    icon: Pilcrow,
    softIcon: TextAlignStart,
  },
  {
    id: 'case',
    icon: CaseSensitive,
    softIcon: CaseSensitive,
  },
  {
    id: 'base64',
    icon: Binary,
    softIcon: Binary,
  },
  {
    id: 'html2md',
    icon: FileCode,
    softIcon: FileCode,
  },
];

export const toolName = (id: string) => t(`tool.${id}.name` as MessageKey);
export const toolDesc = (id: string) => t(`tool.${id}.desc` as MessageKey);
