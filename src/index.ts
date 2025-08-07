import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { cookie } from '@elysiajs/cookie';
import { config } from 'dotenv';
import authRoutes from './routes/auth';

config();

const app = new Elysia()
  .use(cors({ origin: 'http://localhost:3000', credentials: true })) //adjust the cors accordingly when hosting on different platforms
  .use(cookie())
  .use(authRoutes)
  .listen(3001);

console.log('✅ Backend running on http://localhost:3001');
