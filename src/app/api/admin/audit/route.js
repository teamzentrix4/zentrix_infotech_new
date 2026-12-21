import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { currentAdminUser } from '@/lib/adminAuth';
export const dynamic='force-dynamic';
export async function GET(request){
 const user=await currentAdminUser();if(user?.role!=='owner')return NextResponse.json({error:'Permission denied.'},{status:403});
 const month=new URL(request.url).searchParams.get('month')||new Date().toISOString().slice(0,7);
 if(!/^\d{4}-\d{2}$/.test(month))return NextResponse.json({error:'Invalid month.'},{status:400});
 try{const {rows}=await pool.query(`SELECT u.id,u.name,u.email,u.last_login,u.last_logout,u.is_active,COUNT(a.id)::int AS actions,COUNT(a.id) FILTER (WHERE a.action='login')::int AS logins,MAX(a.occurred_at) AS last_activity,COALESCE(jsonb_agg(jsonb_build_object('action',a.action,'resourceType',a.resource_type,'resourceId',a.resource_id,'details',a.details,'occurredAt',a.occurred_at) ORDER BY a.occurred_at DESC) FILTER (WHERE a.id IS NOT NULL),'[]'::jsonb) AS activity FROM admin_users u LEFT JOIN admin_activity a ON a.employee_id=u.id AND date_trunc('month',a.occurred_at)=date_trunc('month',$1::date) GROUP BY u.id ORDER BY u.name`,[`${month}-01`]);return NextResponse.json({month,employees:rows},{headers:{'Cache-Control':'no-store'}});}
 catch{return NextResponse.json({error:'Could not load audit report.'},{status:503});}
}
