import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { pool } from '@/lib/db';
import { sessionValid, sameOrigin } from '@/lib/adminAuth';

export async function POST(request) {
  if (!sessionValid()) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 5 * 1024 * 1024 + 65536) return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 413 });
  try {
    const form = await request.formData(); const file = form.get('file');
    if (!file || typeof file.arrayBuffer !== 'function' || file.size > 5 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) return NextResponse.json({ error: 'Choose a JPG, PNG or WebP image up to 5 MB.' }, { status: 400 });
    const input = Buffer.from(await file.arrayBuffer());
    const meta = await sharp(input, { limitInputPixels: 40000000 }).metadata();
    if (!['jpeg','png','webp'].includes(meta.format) || meta.pages > 1) throw new Error('Invalid image.');
    const image = await sharp(input, { limitInputPixels: 40000000 }).rotate().resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    const id = randomUUID(); await pool.query('INSERT INTO blog_images (id, content_type, data) VALUES ($1,$2,$3)', [id, 'image/webp', image]);
    return NextResponse.json({ url: '/api/blog/images/' + id });
  } catch { return NextResponse.json({ error: 'Unable to process or save image.' }, { status: 400 }); }
}
