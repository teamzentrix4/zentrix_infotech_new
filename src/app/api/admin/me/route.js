import { NextResponse } from 'next/server';
import { currentAdminUser } from '@/lib/adminAuth';
export const dynamic = 'force-dynamic';
export async function GET() {
  const user = await currentAdminUser();
  return user ? NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, permissions: user.permissions } }) : NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
}
