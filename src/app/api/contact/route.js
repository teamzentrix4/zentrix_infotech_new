import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || '').trim().slice(0, 120);
  const phone = String(b.phone || '').trim();
  const email = String(b.email || '').trim().slice(0, 200);
  const message = String(b.message || '').trim().slice(0, 4000);
  if (!/^[A-Za-z ]+$/.test(name) || !/^\d{10}$/.test(phone) || !message || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid name, 10-digit phone number, email and message.' }, { status: 400 });
  }
  try {
    await pool.query(
      'INSERT INTO leads (name,email,phone,service,message,source,seo_page_id,seo_page_title,seo_page_slug,seo_page_url) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
      [name, email, phone, String(b.service || '').slice(0, 60), message, String(b.source || '').slice(0, 60), Number.isSafeInteger(b.seoPage?.id) ? b.seoPage.id : null, String(b.seoPage?.title || '').slice(0, 200), String(b.seoPage?.slug || '').slice(0, 240), String(b.seoPage?.url || '').slice(0, 2048)]
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Could not save your message. Try again shortly.' }, { status: 500 });
  }
}
