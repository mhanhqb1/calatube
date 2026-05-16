import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { db, users, refreshTokens } from '@calatube/db';
import { eq, and, gt } from 'drizzle-orm';

const REFRESH_TTL_DAYS = 7;
const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/api/auth/refresh',
  secure: process.env.NODE_ENV === 'production',
};

function refreshExpiry() {
  const d = new Date();
  d.setDate(d.getDate() + REFRESH_TTL_DAYS);
  return d;
}

export default async function authRoutes(app: FastifyInstance) {
  // POST /api/auth/register
  app.post<{ Body: { email: string; username: string; password: string } }>(
    '/api/auth/register',
    async (req, reply) => {
      const { email, username, password } = req.body;
      if (!email || !username || !password) {
        return reply.code(400).send({ error: 'Thiếu thông tin bắt buộc' });
      }
      if (password.length < 6) {
        return reply.code(400).send({ error: 'Mật khẩu phải có ít nhất 6 ký tự' });
      }

      const [existing] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email.toLowerCase()));
      if (existing) return reply.code(409).send({ error: 'Email đã được sử dụng' });

      const [existingUsername] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.username, username));
      if (existingUsername) return reply.code(409).send({ error: 'Tên người dùng đã tồn tại' });

      const passwordHash = await bcrypt.hash(password, 10);
      const [result] = await db.insert(users).values({
        email: email.toLowerCase(),
        username,
        passwordHash,
      });

      const userId = result.insertId;
      const accessToken = app.jwt.sign({ userId, role: 'user' });
      const token = randomUUID();
      await db.insert(refreshTokens).values({ userId, token, expiresAt: refreshExpiry() });

      reply.setCookie('refresh_token', token, COOKIE_OPTS);
      return { accessToken, user: { id: userId, email: email.toLowerCase(), username, role: 'user' } };
    }
  );

  // POST /api/auth/login
  app.post<{ Body: { email: string; password: string } }>(
    '/api/auth/login',
    async (req, reply) => {
      const { email, password } = req.body;
      if (!email || !password) return reply.code(400).send({ error: 'Thiếu email hoặc mật khẩu' });

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email.toLowerCase()));
      if (!user || !user.passwordHash) return reply.code(401).send({ error: 'Email hoặc mật khẩu không đúng' });

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) return reply.code(401).send({ error: 'Email hoặc mật khẩu không đúng' });

      const accessToken = app.jwt.sign({ userId: user.id, role: user.role });
      const token = randomUUID();
      await db.insert(refreshTokens).values({ userId: user.id, token, expiresAt: refreshExpiry() });

      reply.setCookie('refresh_token', token, COOKIE_OPTS);
      return {
        accessToken,
        user: { id: user.id, email: user.email, username: user.username, avatarUrl: user.avatarUrl, role: user.role },
      };
    }
  );

  // POST /api/auth/refresh
  app.post('/api/auth/refresh', async (req, reply) => {
    const token = (req.cookies as Record<string, string>)?.refresh_token;
    if (!token) return reply.code(401).send({ error: 'No refresh token' });

    const now = new Date();
    const [row] = await db
      .select({ id: refreshTokens.id, userId: refreshTokens.userId, expiresAt: refreshTokens.expiresAt })
      .from(refreshTokens)
      .where(and(eq(refreshTokens.token, token), gt(refreshTokens.expiresAt, now)));

    if (!row) return reply.code(401).send({ error: 'Invalid or expired refresh token' });

    const [user] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, row.userId));
    if (!user) return reply.code(401).send({ error: 'User not found' });

    // Rotate: delete old, issue new
    await db.delete(refreshTokens).where(eq(refreshTokens.id, row.id));
    const newToken = randomUUID();
    await db.insert(refreshTokens).values({ userId: user.id, token: newToken, expiresAt: refreshExpiry() });

    const accessToken = app.jwt.sign({ userId: user.id, role: user.role });
    reply.setCookie('refresh_token', newToken, COOKIE_OPTS);
    return { accessToken };
  });

  // POST /api/auth/logout
  app.post('/api/auth/logout', async (req, reply) => {
    const token = (req.cookies as Record<string, string>)?.refresh_token;
    if (token) await db.delete(refreshTokens).where(eq(refreshTokens.token, token));
    reply.clearCookie('refresh_token', { path: '/api/auth/refresh' });
    return { ok: true };
  });

  // GET /api/auth/me
  app.get('/api/auth/me', { preHandler: [app.authenticate] }, async (req) => {
    const { userId } = req.user;
    const [user] = await db
      .select({ id: users.id, email: users.email, username: users.username, avatarUrl: users.avatarUrl, role: users.role, createdAt: users.createdAt })
      .from(users)
      .where(eq(users.id, userId));
    return user ?? null;
  });
}
