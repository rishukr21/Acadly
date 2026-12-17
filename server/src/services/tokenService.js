import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export const COOKIE_NAME = 'acadly_token';

/**
 * Generate a JWT token for a given user ID
 * @param {string} userId
 * @param {boolean} rememberMe
 */
export const generateToken = (userId, rememberMe = true) => {
  const expiresIn = rememberMe ? (ENV.JWT_EXPIRES_IN || '7d') : '1d';
  return jwt.sign({ id: userId }, ENV.JWT_SECRET, {
    expiresIn,
  });
};

/**
 * Set HTTP-only secure cookie on response object
 * When rememberMe is false, omits maxAge so it acts as a browser session cookie
 */
export const setTokenCookie = (res, token, rememberMe = true) => {
  const isProduction = ENV.NODE_ENV === 'production';

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction, // HTTPS in production
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  };

  if (rememberMe) {
    cookieOptions.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
  }

  res.cookie(COOKIE_NAME, token, cookieOptions);
};

/**
 * Clear the authentication cookie
 */
export const clearTokenCookie = (res) => {
  const isProduction = ENV.NODE_ENV === 'production';

  res.cookie(COOKIE_NAME, '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    expires: new Date(0),
    path: '/',
  });
};
