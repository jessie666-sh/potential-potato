import type { MemberTrait } from '@/types';
import {
  Layout,
  Swords,
  Timer,
  BookOpen,
  Puzzle,
  Compass,
} from 'lucide-react';

const traitConfig: Record<
  MemberTrait,
  { color: string; bg: string; Icon: typeof Layout }
> = {
  'framework-leader': { color: '#2563EB', bg: '#DBEAFE', Icon: Layout },
  opponent: { color: '#DC2626', bg: '#FEE2E2', Icon: Swords },
  'time-keeper': { color: '#16A34A', bg: '#DCFCE7', Icon: Timer },
  storyteller: { color: '#7C3AED', bg: '#EDE9FE', Icon: BookOpen },
  integrator: { color: '#D97706', bg: '#FEF3C7', Icon: Puzzle },
  adjuster: { color: '#0891B2', bg: '#CFFAFE', Icon: Compass },
};

interface MemberBadgeProps {
  trait: MemberTrait;
  traitLabel: string;
  size?: 'sm' | 'md';
}

export function MemberBadge({ trait, traitLabel, size = 'sm' }: MemberBadgeProps) {
  const config = traitConfig[trait] || traitConfig['integrator'];
  const isSmall = size === 'sm';
  const IconComponent = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-medium ${
        isSmall ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      }`}
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      <IconComponent className={`${isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'}`} />
      {traitLabel}
    </span>
  );
}
