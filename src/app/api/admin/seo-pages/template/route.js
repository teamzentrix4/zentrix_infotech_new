import { Document,Packer,Paragraph,TextRun,HeadingLevel } from 'docx';
import { sessionValid } from '@/lib/adminAuth';
import { seoTemplateLines } from '@/lib/seoTemplate';
export async function GET(request){
 if(!sessionValid())return new Response('Please sign in.',{status:401});
 const lines=seoTemplateLines;
 if(new URL(request.url).searchParams.get('format')==='txt')return new Response(lines.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="zentrix-seo-template.txt"','Cache-Control':'no-store'}});
 const headings=new Set(['What is Search Engine Optimization?','Key Benefits of SEO','Our Step-by-Step SEO Process','Frequently Asked Questions']);
 const children=lines.map(line=>{
   if(headings.has(line.replace(/^##\s*/,'')))return new Paragraph({text:line.replace(/^##\s*/,''),heading:HeadingLevel.HEADING_2,spacing:{before:260,after:120}});
   const split=line.indexOf(': ');
   if(split>0&&(/^(URL|META TITLE|META DESCRIPTION|KEYWORDS|BADGE|H1|SUBTITLE|CHIPS|SERVICES|RELATED|Why Choose Zentrix Infotech|Q|A)$/i).test(line.slice(0,split)))return new Paragraph({children:[new TextRun({text:line.slice(0,split+2),bold:true,color:'6D45DE'}),new TextRun(line.slice(split+2))],spacing:{after:160}});
   return new Paragraph({text:line,spacing:{after:140}});
 });
 const doc=new Document({sections:[{children:[new Paragraph({children:[new TextRun({text:'ZENTRIX INFOTECH',bold:true,color:'6D45DE',size:22})]}),new Paragraph({children:[new TextRun({text:'SEO Page Content Template',bold:true,size:34})],spacing:{after:160}}),new Paragraph({text:'Example based on our SEO service. Replace the example URL and content before importing.',spacing:{after:280}}),...children]}]});
 return new Response(await Packer.toBuffer(doc),{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition':'attachment; filename="zentrix-seo-template.docx"','Cache-Control':'no-store'}});
}
