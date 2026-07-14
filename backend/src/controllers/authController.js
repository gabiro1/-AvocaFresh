import * as authService from '../services/authService.js';
import * as accountService from '../services/accountService.js';
import { jwtConfig } from '../config/index.js';

function parseDurationMs(value) {
  if (typeof value === 'number') return value * 1000;
  const match = String(value).trim().match(/^(\d+)(ms|s|m|h|d)$/i);
  if (!match) return undefined;
  const factors = { ms: 1, s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return Number(match[1]) * factors[match[2].toLowerCase()];
}

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  ...(parseDurationMs(jwtConfig.expiresIn) ? { maxAge: parseDurationMs(jwtConfig.expiresIn) } : {}),
};

function setSessionCookie(res, token) { res.cookie('token', token, cookieOptions); }
function clearSessionCookie(res) {
  const { maxAge: _maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie('token', clearOptions);
}

export async function register(req, res, next) {
  try {
    const result = await authService.register(req.validatedBody);

    if (!result.success) {
      const duplicate = result.code === 'EMAIL_CONFLICT';
      return res.status(duplicate ? 409 : 400).json({
        success: false,
        error: { code: result.code || 'VALIDATION_ERROR', message: result.error },
      });
    }

    setSessionCookie(res, result.token);
    res.status(201).json({ success: true, data: { user: result.user } });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const result = await authService.login(email, password);

    if (!result.success) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: result.error },
      });
    }

    setSessionCookie(res, result.token);
    res.json({ success: true, data: { user: result.user } });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const result = await authService.getMe(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res) {
  clearSessionCookie(res);
  res.json({ success: true, data: { message: 'Logged out' } });
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.validatedBody;
    const result = await authService.changePassword(req.user.id, currentPassword, newPassword);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
