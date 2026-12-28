import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../../shared/components/Logo';

const NAV_LINKS = [
  { label: 'Product', href: '#preview' },
  { label: 'How it works', href: '#stages' },
  { label: 'Teams', href: '#roles' },
  { label: 'Inventory', href: '#workflow' },
  { label: 'FAQ', href: '#faq' },
] as const;

export function LandingNav() {
  const [pilled, setPilled] = useState(false);
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setPilled(window.scrollY > 24);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    const desktop = window.matchMedia('(min-width: 56rem)');
    desktop.addEventListener('change', close);
    document.addEventListener('pointerdown', outside);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);

  return (
    <header
      data-purpose="site-navigation"
      ref={header}
      className={`sticky top-0 z-50 backdrop-blur-md border-stone-200/70 bg-white${pilled ? ' nav-pill' : ''}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <a aria-label="FrameBase home" href="#top" onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-links"
          aria-label={open ? 'Close menu' : 'Open menu'}
          ref={toggle}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="site-links" aria-label="Main" data-open={open}>
          {NAV_LINKS.map(({ label, href }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <Link className="compact-login" to="/login">
            Log in
          </Link>
        </nav>
        <div className="flex items-center gap-5">
          <Link
            className="text-[14.5px] font-medium text-stone-700 hover:text-stone-900 px-2 py-1"
            to="/login"
          >
            Log in
          </Link>
          <Link
            className="inline-flex items-center justify-center text-[14px] font-medium text-white bg-stone-900 hover:bg-stone-800 transition-all rounded-md px-5 py-2.5 shadow-sm hover:shadow"
            to="/register"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
