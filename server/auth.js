import { jwtVerify } from 'jose';

export async function isTeacherSession(req) {
  const name = '__Host-teacher_session';
  const secret = process.env.TEACHER_SESSION_SECRET;
  if (!secret || secret.length < 32 || !process.env.TEACHER_USERNAME) return false;
  const token = (req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
  if (!token || token.length > 2048) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ['HS256'], issuer: 'quangduy-teacher', audience: 'teacher', maxTokenAge: 8 * 60 * 60 });
    return payload.sub === process.env.TEACHER_USERNAME && payload.role === 'teacher';
  } catch { return false; }
}
