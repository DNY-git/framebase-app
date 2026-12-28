import { useEffect, useRef } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { Ellipsis, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { Logo } from '../shared/components/Logo';
import { useSidebarStore } from '../stores/sidebar-store';
import { NAV_GROUPS } from './nav-items';
import { NavRow, NavUserCard } from './NavPieces';

const shortcuts = NAV_GROUPS.flatMap(({ items }) => items).filter(({ to }) =>
  ['/dashboard', '/projects', '/tasks', '/inventory'].includes(to),
);

export function MobileBubbleNav() {
  const { mobileOpen, openMobile, closeMobile } = useSidebarStore();
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = menu.current;
    if (!mobileOpen || !dialog) return;
    dialog.showModal();
    const desktop = window.matchMedia('(min-width: 64rem)');
    desktop.addEventListener('change', closeMobile);
    return () => {
      desktop.removeEventListener('change', closeMobile);
      dialog.close();
    };
  }, [mobileOpen, closeMobile]);

  return (
    <>
      <nav className="workspace-shortcuts" aria-label="Primary navigation">
        {shortcuts.map(({ to, icon: Icon, label }) => (
          <NavLink to={to} key={to}><Icon />{label}</NavLink>
        ))}
        <button type="button" aria-haspopup="dialog" aria-expanded={mobileOpen} onClick={openMobile}>
          <Ellipsis />More
        </button>
      </nav>
      <dialog
        ref={menu}
        className="workspace-sheet"
        aria-label="Navigation menu"
        onCancel={closeMobile}
        onClick={(event) => { if (event.target === event.currentTarget) closeMobile(); }}
      >
        <HStack className="sidebar-heading" justify="between" align="center">
          <Logo />
          <button type="button" aria-label="Close navigation menu" onClick={closeMobile}>
            <X size={18} />
          </button>
        </HStack>
        <nav className="sidebar-links" aria-label="All pages">
          {NAV_GROUPS.map(({ id, label, items }) => (
            <section key={id}>
              <h2>{label}</h2>
              <ul>
                {items.map((item) => (
                  <NavRow key={item.to} {...item} end={item.to === '/dashboard'} variant="mobile" onNavigate={closeMobile} />
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <NavUserCard onNavigate={closeMobile} />
      </dialog>
    </>
  );
}
