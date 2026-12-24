import { NextResponse } from 'next/server';
import { currentAdminUser } from '@/lib/adminAuth';
import { queryList, ListQueryError, listHeaders } from '@/lib/listQuery';
export const dynamic='force-dynamic';
export async function GET(request) {
 const user=await currentAdminUser();if(user?.role!=='owner')return NextResponse.json({error:'Permission denied.'},{status:403});
 try {
  const params=new URL(request.url).searchParams;
  const month=params.get('month')||new Date().toISOString().slice(0,7);
  if(!/^(?:[1-9]\d{3})-(?:0[1-9]|1[0-2])$/.test(month))throw new ListQueryError('Invalid month.');
  const employee=params.get('employee');
  if(employee&&!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(employee))throw new ListQueryError('Invalid employee.');
  const source=employee?`SELECT id,action,resource_type AS "resourceType",resource_id AS "resourceId",details,occurred_at AS "occurredAt" FROM admin_activity WHERE employee_id=$2 AND occurred_at >= $1::date AND occurred_at < $1::date + interval '1 month'`:
   `SELECT u.id,u.name,u.email,u.last_login,u.last_logout,u.is_active,count(a.id)::int AS actions,count(a.id) FILTER(WHERE a.action='login')::int AS logins,max(a.occurred_at) AS last_activity FROM admin_users u LEFT JOIN admin_activity a ON a.employee_id=u.id AND a.occurred_at >= $1::date AND a.occurred_at < $1::date + interval '1 month' GROUP BY u.id`;
  const {items,pagination}=await queryList(params,{source,values:employee?[month+'-01',employee]:[month+'-01'],defaultSort:employee?'occurred_at':'name',defaultOrder:employee?'desc':'asc',
   search:employee?"concat_ws(' ',action,\"resourceType\",details::text)":"name || ' ' || email",
   sorts:employee?{occurred_at:'"occurredAt"',created_at:'"occurredAt"',action:'action'}:{name:'lower(name)',last_activity:'last_activity',actions:'actions'},
   filters:employee?{action:{sql:p=>`action=${p}`},resourceType:{sql:p=>`"resourceType"=${p}`}}:{}});
  return NextResponse.json({month,[employee?'activity':'employees']:items,pagination},{headers:listHeaders});
 }catch(e){return NextResponse.json({error:e.status===400?e.message:'Could not load audit report.'},{status:e.status||503});}
}
