import { NextResponse } from 'next/server';
import { citiesList } from '@/lib/listModules';
export const dynamic='force-dynamic';
export async function GET(request) {
 try { const {items,pagination}=await citiesList(new URL(request.url).searchParams); return NextResponse.json({cities:items,pagination},{headers:{'Cache-Control':'no-store'}}); }
 catch(e){return NextResponse.json({error:e.status===400?e.message:'Unable to load cities.'},{status:e.status||503});}
}
