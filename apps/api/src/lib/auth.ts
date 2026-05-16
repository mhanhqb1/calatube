import type { FastifyRequest, FastifyReply } from 'fastify';

export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
}

// Augment @fastify/jwt to type req.user correctly
declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: JwtPayload;
    user: JwtPayload;
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

export function registerAuth(app: import('fastify').FastifyInstance) {
  app.decorate('authenticate', async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      await req.jwtVerify();
    } catch {
      reply.status(401).send({ error: 'Chưa đăng nhập' });
    }
  });
}
