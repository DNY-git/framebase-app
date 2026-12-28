import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LayoutGrid, Loader2 } from '../shared/components/icons';
import { FilterDropdown, type FilterDropdownOption } from '../shared/components/FilterDropdown';
import { Logo } from '../shared/components/Logo';
import { useAuthStore } from '../stores/auth-store';
import type { User } from '../stores/auth-store';
import { GoogleAuthOption } from '../shared/components/GoogleAuthOption';

const demoEndpoint =
  import.meta.env.DEV && import.meta.env.LOCAL_DEMO === true ? '/__local/demo-login' : null;

const demoOptions: FilterDropdownOption[] = import.meta.env.DEV
  ? import.meta.env.LOCAL_DEMO_OPTIONS ?? []
  : [];

interface LoginApiResponse {
  data?: {
    accessToken: string;
    refreshToken: string;
    user?: User;
  };
  message?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [demoAccount, setDemoAccount] = useState(() =>
    demoOptions.find(({ value }) => value === searchParams.get('demo'))?.value ?? demoOptions[0]?.value,
  );
  const next = searchParams.get('next') ?? '/dashboard';
  const { login, fetchUser } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState<'password' | 'demo' | null>(null);
  const [error, setError] = useState<string | null>(
    searchParams.get('error') === 'google_unavailable'
      ? 'Google sign-in is unavailable here. Sign in with your email and password.'
      : null,
  );

  const signIn = async (method: 'password' | 'demo') => {
    if (pending) return;
    setPending(method);
    setError(null);

    try {
      const demo = method === 'demo' && demoEndpoint;
      const res = await fetch(demo || '/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(demo && demoAccount ? { 'X-Framebase-Demo': demoAccount } : {}),
        },
        body: demo ? undefined : JSON.stringify({ email, password }),
      });
      const body: LoginApiResponse = await res.json();

      if (!res.ok || !body.data?.accessToken || !body.data.refreshToken) {
        throw new Error(body.message || 'Login failed. Please check your credentials.');
      }

      login(body.data.accessToken, body.data.refreshToken, body.data.user);
      if (import.meta.env.DEV && demo && demoAccount) {
        // Start the chosen profile with a clean query cache and workspace state.
        window.location.replace('/dashboard?days=365');
        return;
      }
      await fetchUser();
      navigate(demo ? '/dashboard' : next);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="account-screen flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <a href="/" aria-label="FrameBase home"><Logo /></a>
          </div>
          <h1>Sign in to your account</h1>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-danger/20 bg-danger/5 p-3 text-sm text-danger">
              {error}
            </div>
          )}

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void signIn('password');
            }}
          >
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-foreground">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={pending !== null}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-action px-4 text-sm font-medium text-action-foreground transition-colors hover:bg-action/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending === 'password' && <Loader2 className="h-4 w-4 animate-spin" />}
              {pending === 'password' ? 'Signing in...' : 'Sign in'}
            </button>

            {demoEndpoint && demoOptions.length > 0 && (
              <fieldset className="min-w-0">
                <legend className="mb-1.5 text-sm font-medium text-foreground">Demo account</legend>
                <FilterDropdown
                  value={demoAccount ?? ''}
                  onChange={setDemoAccount}
                  options={demoOptions}
                  disabled={pending !== null}
                />
              </fieldset>
            )}
            {demoEndpoint && (
              <Button
                label="Open demo dashboard"
                type="button"
                variant="secondary"
                size="lg"
                width="100%"
                icon={<LayoutGrid className="h-4 w-4" aria-hidden="true" />}
                className="rounded-lg border border-border bg-surface text-sm font-medium text-foreground hover:bg-surface-muted"
                isDisabled={pending !== null}
                isLoading={pending === 'demo'}
                onClick={() => void signIn('demo')}
              />
            )}
          </form>

          <GoogleAuthOption next={next} label="Continue with Google" />

          <div className="mt-4 text-center text-sm text-foreground-muted">
            Don&apos;t have an account?{' '}
            <Link to={next !== '/dashboard' ? `/register?next=${encodeURIComponent(next)}` : '/register'} className="font-medium text-primary hover:underline">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
