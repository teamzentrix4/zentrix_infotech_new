import { Document, Packer, Paragraph, TextRun } from 'docx';
import { sessionValid } from '@/lib/adminAuth';
export async function GET(){
 if(!sessionValid())return new Response('Please sign in.',{status:401});
 const fields=['slug','title','metaTitle','metaDescription','keywords','canonical','badge','subtitle','buttonText','buttonLink'];
 const doc=new Document({sections:[{children:[new Paragraph({children:[new TextRun({text:'Zentrix SEO Page Import Template',bold:true,size:30})]}),new Paragraph('Enter one value after each field name. Import creates an unsaved draft for review.'),...fields.map(f=>new Paragraph(f+': '))]}]});
 const data=await Packer.toBuffer(doc);
 return new Response(data,{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition':'attachment; filename="zentrix-seo-template.docx"','Cache-Control':'no-store'}});
}
