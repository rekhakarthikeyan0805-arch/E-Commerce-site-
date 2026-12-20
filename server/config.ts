import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

// Read signing key from environment; generate an ephemeral CSPRNG key in memory if unset.
export const JWT_SECRET: string =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export const MONGODB_URI: string = (process.env.MONGODB_URI || '').trim();
export const PORT: number = Number(process.env.PORT) || 3000;
export const COOKIE_NAME = 'shopease_token';
export const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
