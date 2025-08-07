import { Elysia } from 'elysia';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcrypt';
import { signToken, verifyToken } from '../lib/jwt';

const authRoutes = new Elysia({ prefix: '/auth' })

  .post('/signup', async ({ body, cookie, set }) => {
    const { email, password } = body as any;

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return set.status = 400, { error: 'User exists' };

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed }
    });

    const token = signToken({ userId: user.id });
    cookie.token.set({
      value: token,
      httpOnly: true,
      secure: true, //false for safari testing
      sameSite: 'strict', //lax for safari testing
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    });

    return { success: true };
  })

  .post('/login', async ({ body, cookie, set }) => {
    const { email, password } = body as any;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return set.status = 401, { error: 'Invalid credentials' };
    }

    const token = signToken({ userId: user.id });
    cookie.token.set({
      value: token,
      httpOnly: true,
      secure: true, //false for safari testing
      sameSite: 'strict', //lax for safari testing
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    });

    return { success: true };
  })

  .get('/me', async ({ cookie, set }) => {
    const token = cookie.token.value;

    if (!token) {
      set.status = 401;
      return { error: 'No token provided' };
    }

    try {
      const decoded = verifyToken(token);

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, email: true } 
    });

        if (!user) {
        set.status = 404;
        return { error: 'User not found' };
        }

        return { user };
    } catch {
        set.status = 401;
        return { error: 'Invalid or expired token' };
        }
    })

  .post('/logout', ({ cookie }) => {
    cookie.token.set({ value: '', path: '/', maxAge: 0 });
    return { success: true };
  });

export default authRoutes;
