import { Fragment } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Logo } from '../shared/components/Logo';
import { useSidebarStore } from '../stores/sidebar-store';
import { NAV_GROUPS } from './nav-items';
import { NavDivider, NavRow, PillButton, PillNavLink } from './NavPieces';

export function BubbleNav() {
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);

  return (
    <aside className="workspace-sidebar" aria-label="Workspace navigation">
      <HStack className="sidebar-heading" align="center" justify={collapsed ? 'center' : 'between'}>
        {!collapsed && <Logo />}
        <PillButton
          label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          ariaExpanded={!collapsed}
          onClick={toggleCollapsed}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </PillButton>
      </HStack>
      <nav className="sidebar-links" aria-label="Main navigation">
        {NAV_GROUPS.map(({ id, label, items }, index) => collapsed ? (
          <Fragment key={id}>
            {index > 0 && <NavDivider />}
            {items.map((item) => (
              <PillNavLink key={item.to} {...item} end={item.to === '/dashboard'} />
            ))}
          </Fragment>
        ) : (
          <section key={id} aria-label={label}>
            {label && <h2>{label}</h2>}
            <ul>
              {items.map((item) => (
                <NavRow key={item.to} {...item} end={item.to === '/dashboard'} />
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </aside>
  );
}
