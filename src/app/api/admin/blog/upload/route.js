import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { currentAdminUser, hasPermission, sameOrigin } from '@/lib/adminAuth';
import { uploadImageToCloudinary } from '@/lib/cloudinaryUpload';
import { pool } from '@/lib/db';

export const runtime = 'nodejs';

export async function POST(request) {
  const user = await currentAdminUser(); if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 }); if (!hasPermission(user, 'blog') && !hasPermission(user, 'seo') && !hasPermission(user, 'cities')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 25 * 1024 * 1024 + 65536) return NextResponse.json({ error: 'Image must be 25 MB or smaller.' }, { status: 413 });
  try {
    const form = await request.formData(); const file = form.get('file');
    if (!file || typeof file.arrayBuffer !== 'function' || file.size > 25 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) return NextResponse.json({ error: 'Choose a JPG, PNG or WebP image up to 25 MB.' }, { status: 400 });
    const input = Buffer.from(await file.arrayBuffer());
    const meta = await sharp(input, { limitInputPixels: 40000000 }).metadata();
    if (!['jpeg','png','webp'].includes(meta.format) || meta.pages > 1) throw new Error('Invalid image.');
    const image = await sharp(input, { limitInputPixels: 40000000 }).rotate().resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    try {
      const uploaded = await uploadImageToCloudinary(image, { folder: 'zentrix/admin-uploads', filename: file.name || 'image.webp' });
      return NextResponse.json(uploaded, { headers: { 'Cache-Control': 'no-store' } });
    } catch (cloudinaryError) {
      console.warn('Cloudinary upload unavailable; saving image in the database:', cloudinaryError.message);
      const id = randomUUID();
      await pool.query('INSERT INTO blog_images (id, content_type, data) VALUES ($1, $2, $3)', [id, 'image/webp', image]);
      return NextResponse.json({ url: `/api/blog/images/${id}`, width: meta.width, height: meta.height, bytes: image.length }, { headers: { 'Cache-Control': 'no-store' } });
    }
  } catch (error) {
    console.error('Image upload error:', error.message);
    return NextResponse.json({ error: 'Unable to process or save image.' }, { status: 503 });
  }
}
