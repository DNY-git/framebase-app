import { HardHat } from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';
import {
  LayoutGrid,
  FolderKanban,
  Users,
  CheckSquare,
  Package,
  BarChart3,
  FileText,
  ClipboardList,
  Settings,
} from '../shared/components/icons';

export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  /** Route handled by the router (never a full page reload). */
  to: string;
  label: string;
  icon: NavIcon;
}

export interface NavGroup {
  /** Stable React key. */
  id: string;
  label: string;
  items: readonly NavItem[];
}

/** Common destinations for the sidebar, mobile sheet, and workspace search. */
export const NAV_GROUPS: readonly NavGroup[] = [
  {
    id: 'main',
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
      { to: '/projects', label: 'Projects', icon: FolderKanban },
      { to: '/team', label: 'Team', icon: Users },
      { to: '/tasks', label: 'Tasks', icon: CheckSquare },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      { to: '/equipment', label: 'Equipment', icon: HardHat },
      { to: '/inventory', label: 'Inventory', icon: Package },
      { to: '/reports', label: 'Reports', icon: BarChart3 },
      { to: '/documents', label: 'Documents', icon: FileText },
    ],
  },
  {
    id: 'admin',
    label: 'Management',
    items: [
      { to: '/audit', label: 'Audit log', icon: ClipboardList },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];
