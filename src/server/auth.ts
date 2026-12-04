import { SignJWT, jwtVerify } from 'jose';
import type { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import type { AdminUser } from '@/lib/types';
import { getDb } from '@/server/mongodb';

export const ADMIN_SESSION_COOKIE = 'croche_lights_admin';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET is not configured or is shorter than 32 characters');
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export async function createAdminToken(user: AdminUser) {
  return new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function getAdminFromRequest(request: NextRequest): Promise<AdminUser | null> {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return null;
    } catch {
      return null;
    }
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (!payload.sub || typeof payload.email !== 'string') return null;

    const db = await getDb();
    const user = await db.collection('admin_users').findOne({ email: payload.email });
    if (!user || String(user._id) !== payload.sub) return null;

    if (user.passwordChangedAt instanceof Date && payload.iat) {
      const passwordChangedAtSeconds = Math.floor(user.passwordChangedAt.getTime() / 1000);
      if (payload.iat < passwordChangedAtSeconds) return null;
    }

    return { id: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export const adminSessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_DURATION_SECONDS,
};
