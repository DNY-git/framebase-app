import { useEffect, useRef, useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse, ProjectDomain } from '@constructtrack/types';
import { ArrowUpRight, Building2, Search, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { authFetch } from '../auth-fetch';
import { useAuthStore } from '../stores/auth-store';
import { NAV_GROUPS } from './nav-items';

const pages = NAV_GROUPS.flatMap(({ items }) => items);

export function WorkspaceSearch() {
  const user = useAuthStore((s) => s.user);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [term, setTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    function openSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        dialog.current?.showModal();
        input.current?.select();
      }
    }
    window.addEventListener('keydown', openSearch);
    return () => window.removeEventListener('keydown', openSearch);
  }, []);

  const query = value.trim();
  useEffect(() => {
    const timeout = window.setTimeout(() => setTerm(query), 200);
    return () => window.clearTimeout(timeout);
  }, [query]);

  const projects = useQuery({
    queryKey: ['workspace-search', user?.tenantId, user?.id, term],
    enabled: !!term && query === term,
    queryFn: async ({ signal }) => {
      const response = await authFetch(`/api/v1/projects?search=${encodeURIComponent(term)}&perPage=5`, { signal });
      if (!response.ok) throw new Error('Project search is unavailable.');
      return ((await response.json()) as ApiResponse<ProjectDomain[]>).data;
    },
  });
  const matches = pages.filter((page) => page.label.toLowerCase().includes(query.toLowerCase()));
  const results = term === query && term ? projects.data ?? [] : [];
  const destination = results[0] ? `/projects/${results[0].id}` : matches[0]?.to;

  function close() {
    dialog.current?.close();
  }

  return (
    <>
      <button type="button" className="workspace-search" aria-label="Search workspace"
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Search size={16} /> Search workspace <kbd>{navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="workspace-finder"
        aria-label="Search projects and pages"
        onClose={() => { setValue(''); setTerm(''); }}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      >
        <HStack as="form" gap={3} align="center" padding={4}
          onSubmit={(event) => {
            event.preventDefault();
            close();
            navigate(destination ?? `/projects?search=${encodeURIComponent(query)}`);
          }}>
          <Search size={18} />
          <input autoFocus ref={input} type="text" inputMode="search" aria-label="Search projects and pages"
            placeholder="Search projects and pages" value={value} onChange={(e) => setValue(e.target.value)} />
          <button type="button" aria-label="Close search" onClick={close}><X size={18} /></button>
        </HStack>
        <nav aria-label="Search results">
          {query && <p role="status">
            {query !== term || projects.isPending ? 'Searching projects…'
              : projects.isError ? projects.error.message : results.length ? 'Projects' : 'No matching projects'}
          </p>}
          {results.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`} onClick={close}>
              <Building2 size={17} /> {project.name} <small>{project.code}</small>
            </Link>
          ))}
          {!!matches.length && <p>Pages</p>}
          {matches.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={close}><Icon /> {label} <ArrowUpRight /></Link>
          ))}
        </nav>
      </dialog>
    </>
  );
}
