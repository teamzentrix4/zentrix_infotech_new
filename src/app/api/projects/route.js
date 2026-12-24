import { NextResponse } from 'next/server';
import { projectList } from '@/lib/projectLists';
import { listHeaders } from '@/lib/listQuery';

export const dynamic = 'force-dynamic';
export async function GET(request) {
  try {
    const {items,pagination} = await projectList(new URL(request.url).searchParams);
    return NextResponse.json({projects:items,pagination},{headers:listHeaders});
  } catch (error) {
    return NextResponse.json({error:error.status===400?error.message:'Unable to load projects.'},{status:error.status||503});
  }
}
