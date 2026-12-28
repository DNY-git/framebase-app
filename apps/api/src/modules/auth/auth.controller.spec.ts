import { ConfigService } from '@nestjs/config';
import { ErrorCode } from '@constructtrack/types';
import type { Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import type { AppConfig } from '../../config/configuration';
import { AuthController } from './auth.controller';
import type { AuthService } from './auth.service';
import { GoogleCodeService } from './google-code.service';
import type { GoogleStrategy } from './google.strategy';

function setup(enabled: boolean) {
  const buildGoogleState = vi.fn(() => 'signed-state');
  const authorizeURLForClient = vi.fn(() => 'https://accounts.google.com/consent');
  const redirect = vi.fn();
  const controller = new AuthController(
    { buildGoogleState } as unknown as AuthService,
    new GoogleCodeService(),
    new ConfigService<AppConfig, true>({ appUrl: 'http://localhost:5173/' }),
    enabled ? ({ authorizeURLForClient } as unknown as GoogleStrategy) : null,
  );
  const response = { redirect } as unknown as Response;
  return { controller, response, redirect, buildGoogleState };
}

describe('Google sign-in availability', () => {
  it('offers email login to browsers when Google is missing', async () => {
    const { controller, response, redirect } = setup(false);
    expect(controller.providers()).toEqual({ google: false });
    await controller.googleLogin(undefined, response, 'text/html,application/xhtml+xml');
    expect(redirect).toHaveBeenCalledWith('http://localhost:5173/login?error=google_unavailable');
  });

  it('keeps the existing unavailable error for JSON clients', async () => {
    const { controller, response, redirect } = setup(false);
    await expect(controller.googleLogin(undefined, response, 'application/json')).rejects.toMatchObject({
      errorCode: ErrorCode.AUTH_GOOGLE_NOT_CONFIGURED,
      status: 503,
    });
    expect(redirect).not.toHaveBeenCalled();
  });

  it('uses the dashboard by default and passes explicit destinations to the state builder', async () => {
    const { controller, response, redirect, buildGoogleState } = setup(true);
    expect(controller.providers()).toEqual({ google: true });
    await controller.googleLogin(undefined, response, 'text/html');
    expect(buildGoogleState).toHaveBeenCalledWith('/dashboard');
    expect(redirect).toHaveBeenCalledWith('https://accounts.google.com/consent');
    await controller.googleLogin('/projects', response, 'text/html');
    expect(buildGoogleState).toHaveBeenLastCalledWith('/projects');
  });
});
