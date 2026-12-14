import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';
import { groups, tracks } from '../../data/selection2026';

export const prerender = false;

const error = (status: number) => Response.json({ success: false }, { status });
const recent = new Map<string, number>();
const siteOrigins = new Set(['https://www.michaelwong.space', 'https://michaelwong.space']);

export const POST: APIRoute = async ({ request, url, clientAddress }) => {
  const origin = request.headers.get('origin');
  if (!origin || (origin !== url.origin && !siteOrigins.has(origin))) return error(403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return error(415);
  if (Number(request.headers.get('content-length')) > 1024) return error(413);
  const body = await request.json().catch(() => null);
  const { name, picks } = body ?? {};
  if (typeof name !== 'string' || name.length > 24 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(name) ||
      !Array.isArray(picks) || picks.length !== groups.length) return error(400);
  const works = groups.map((group, i) => group.find(w => w.slug === picks[i]));
  if (works.some(w => !w)) return error(400);

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) return error(503);

  // Best-effort throttling within a warm function instance.
  const now = Date.now();
  for (const [ip, until] of recent) if (until <= now) recent.delete(ip);
  if (recent.has(clientAddress)) return error(429);
  recent.set(clientAddress, now + 15000);

  try {
    const mail = nodemailer.createTransport({
      host: 'smtp.126.com', port: 465, secure: true, auth: { user, pass },
      connectionTimeout: 7000, greetingTimeout: 5000, socketTimeout: 10000,
    });
    await mail.sendMail({
      from: user,
      to: 'michaelwong007@126.com',
      subject: '碘伏诗文 · 2026 年度评选',
      text: [
        '读者署名　' + (name.trim() || '匿名'),
        ...works.map((w, i) => tracks[i] + '　《' + w!.title + '》　' + w!.date),
        new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
      ].join('\n'),
    });
    return Response.json({ success: true });
  } catch {
    recent.delete(clientAddress);
    return error(502);
  }
};
