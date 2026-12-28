import { useQuery } from '@tanstack/react-query';
import { apiUrl } from '../../api-base';
import { Google } from './icons';

export function GoogleAuthOption({ next, label }: { next: string; label: string }) {
  const { data: enabled } = useQuery({
    queryKey: ['auth', 'providers'],
    queryFn: async ({ signal }) => {
      const response = await fetch(apiUrl('/api/v1/auth/providers'), { signal });
      if (!response.ok) return false;
      const body: { data?: { google?: boolean } } = await response.json();
      return body.data?.google === true;
    },
    retry: false,
  });

  if (!enabled) return null;
  const url = apiUrl(`/api/v1/auth/google?next=${encodeURIComponent(next)}`);

  return (
    <>
      <p className="my-4 flex items-center gap-3 text-xs uppercase tracking-wide text-foreground-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        or
      </p>
      <a
        href={url}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
      >
        <Google className="h-4 w-4" />
        {label}
      </a>
    </>
  );
}
