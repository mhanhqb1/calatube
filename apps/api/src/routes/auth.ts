import type { FastifyPluginAsync } from 'fastify';
import { db, users, refreshTokens } from '@calatube/db';
import { eq, and, gt } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { toSlug } from '../lib/slug.js';

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function safeUser(u: typeof users.$inferSelect) {
  const { passwordHash, ...rest } = u;
  return rest;
}

export const authRoutes: FastifyPluginAsync = async (app) => {
  // POST /api/auth/register
  app.post('/register', async (req, reply) => {
    const { email, username, password, displayName } = req.body as {
      email: string;
      username: string;
      password: string;
      displayName?: string;
    };

    if (!email || !username || !password) {
      return reply.status(400).send({ error: 'Thiếu thông tin bắt buộc' });
    }
    if (password.length < 6) {
      return reply.status(400).send({ error: 'Mật khẩu phải ít nhất 6 ký tự' });
    }

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email.toLowerCase()));
    if (existing.length) return reply.status(409).send({ error: 'Email đã được sử dụng' });

    const existingUsername = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username));
    if (existingUsername.length) return reply.status(409).send({ error: 'Tên đăng nhập đã được sử dụng' });

    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(users).values({
      email: email.toLowerCase(),
      username,
      passwordHash,
      displayName: displayName || username,
    }).returning();

    const accessToken = app.jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: ACCESS_TOKEN_TTL }
    );

    const refreshToken = crypto.randomUUID();
    await db.insert(refreshTokens).values({
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    });

    reply.setCookie('refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/api/auth/refresh',
      maxAge: REFRESH_TOKEN_TTL_MS / 1000,
    });

    return reply.status(201).send({ user: safeUser(user), accessToken });
  });

  // POST /api/auth/login
  app.post('/login', async (req, reply) => {
    const { email, password } = req.body as { email: string; password: string };
    if (!email || !password) return reply.status(400).send({ error: 'Thiếu email hoặc mật khẩu' });

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()));

    if (!user || !user.isActive) return reply.status(401).send({ error: 'Email hoặc mật khẩu không đúng' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return reply.status(401).send({ error: 'Email hoặc mật khẩu không đúng' });

    const accessToken = app.jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: ACCESS_TOKEN_TTL }
    );

    const refreshToken = crypto.randomUUID();
    await db.insert(refreshTokens).values({
      userId: user.id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    });

    reply.setCookie('refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/api/auth/refresh',
      maxAge: REFRESH_TOKEN_TTL_MS / 1000,
    });

    return { user: safeUser(user), accessToken };
  });

  // POST /api/auth/refresh
  app.post('/refresh', async (req, reply) => {
    const token = (req.cookies as Record<string, string>)['refresh_token'];
    if (!token) return reply.status(401).send({ error: 'Không có refresh token' });

    const [row] = await db
      .select({ id: refreshTokens.id, userId: refreshTokens.userId, expiresAt: refreshTokens.expiresAt })
      .from(refreshTokens)
      .where(and(eq(refreshTokens.token, token), gt(refreshTokens.expiresAt, new Date())));

    if (!row) return reply.status(401).send({ error: 'Refresh token hết hạn hoặc không hợp lệ' });

    const [user] = await db.select().from(users).where(eq(users.id, row.userId));
    if (!user || !user.isActive) return reply.status(401).send({ error: 'Tài khoản không tồn tại' });

    // Rotate refresh token
    await db.delete(refreshTokens).where(eq(refreshTokens.id, row.id));
    const newRefreshToken = crypto.randomUUID();
    await db.insert(refreshTokens).values({
      userId: user.id,
      token: newRefreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    });

    reply.setCookie('refresh_token', newRefreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/api/auth/refresh',
      maxAge: REFRESH_TOKEN_TTL_MS / 1000,
    });

    const accessToken = app.jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: ACCESS_TOKEN_TTL }
    );

    return { accessToken };
  });

  // POST /api/auth/logout
  app.post('/logout', async (req, reply) => {
    const token = (req.cookies as Record<string, string>)['refresh_token'];
    if (token) {
      await db.delete(refreshTokens).where(eq(refreshTokens.token, token));
    }
    reply.clearCookie('refresh_token', { path: '/api/auth/refresh' });
    return { success: true };
  });

  // GET /api/auth/me
  app.get('/me', { preHandler: [app.authenticate] }, async (req) => {
    const [user] = await db.select().from(users).where(eq(users.id, req.user.sub));
    if (!user) return { user: null };
    return { user: safeUser(user) };
  });
};
