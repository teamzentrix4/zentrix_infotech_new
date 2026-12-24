import { Document,Packer,Paragraph,TextRun,HeadingLevel } from 'docx';
import { currentAdminUser,hasPermission } from '@/lib/adminAuth';
import { seoTemplateLines } from '@/lib/seoTemplate';
import { cityHubTemplateLines } from '@/lib/cityHubTemplate';
import { blankCityHub } from '@/lib/cityHubDefaults';
export async function GET(request){
 const user=await currentAdminUser();if(!user)return new Response('Please sign in.',{status:401});
 const params=new URL(request.url).searchParams,type=params.get('type')==='city-hub'?'city-hub':'seo';
 if(!hasPermission(user,type==='city-hub'?'cities':'seo'))return new Response('Permission denied.',{status:403});
 const lines=type==='city-hub'?cityHubTemplateLines:seoTemplateLines;
 const filename=type==='city-hub'?'zentrix-city-hub-template':'zentrix-seo-template';
 if(params.get('format')==='txt'){
   const content=type==='city-hub'?JSON.stringify(blankCityHub({name:'Moradabad',slug:'moradabad'}),null,2):lines.join('\n');
   return new Response(content,{headers:{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':`attachment; filename="${filename}.txt"`,'Cache-Control':'no-store'}});
 }
 const headings=type==='city-hub'?new Set(['SERVICES','WHY CHOOSE US','INDUSTRIES','SERVICE DIRECTORY','CONTACT CALLOUT','FREQUENTLY ASKED QUESTIONS']):new Set(['What is Search Engine Optimization?','Key Benefits of SEO','Our Step-by-Step SEO Process','Frequently Asked Questions']);
 const children=lines.map(line=>{
   if(headings.has(line.replace(/^##\s*/,'')))return new Paragraph({text:line.replace(/^##\s*/,''),heading:HeadingLevel.HEADING_2,spacing:{before:260,after:120}});
   const split=line.indexOf(': ');
   if(split>0&&(/^(URL|META TITLE|META DESCRIPTION|KEYWORDS|BADGE|H1|SUBTITLE|CHIPS|SERVICES|RELATED|Why Choose Zentrix Infotech|Q|A)$/i).test(line.slice(0,split)))return new Paragraph({children:[new TextRun({text:line.slice(0,split+2),bold:true,color:'6D45DE'}),new TextRun(line.slice(split+2))],spacing:{after:160}});
   return new Paragraph({text:line,spacing:{after:140}});
 });
 const doc=new Document({sections:[{children}]});
 return new Response(await Packer.toBuffer(doc),{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition':`attachment; filename="${filename}.docx"`,'Cache-Control':'no-store'}});
}
