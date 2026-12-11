import sanitizeHtml from 'sanitize-html';

export const BLOG_HTML_OPTIONS = {
  allowedTags:['p','br','h2','h3','h4','strong','b','em','i','u','s','ul','ol','li','a','blockquote','img','table','thead','tbody','tr','th','td','figure','figcaption'],
  allowedAttributes:{a:['href','title'],img:['src','alt']},
  allowedSchemes:['http','https','mailto'],
  allowProtocolRelative:false
};
const escape = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export function legacyBody(post) {
  const out=[];
  if(post.introduction)out.push('<p>'+escape(post.introduction)+'</p>');
  for(const section of post.sections||[]){
    out.push('<h2>'+escape(section.heading)+'</h2>');
    for(const item of section.content||[]){
      if(item.type==='paragraph'||item.type==='callout')out.push('<p>'+String(item.text||'')+'</p>');
      else if(item.type==='subheading')out.push('<h3>'+escape(item.text)+'</h3>');
      else if(item.type==='quote')out.push('<blockquote>'+escape(item.text)+(item.author?' — '+escape(item.author):'')+'</blockquote>');
      else if(item.type==='bullets'||item.type==='numbered'){const tag=item.type==='bullets'?'ul':'ol';out.push('<'+tag+'>'+(item.items||[]).map(v=>'<li>'+escape(v)+'</li>').join('')+'</'+tag+'>');}
      else if(item.type==='image')out.push('<figure><img src="'+escape(item.url)+'" alt="'+escape(item.alt)+'">'+(item.caption?'<figcaption>'+escape(item.caption)+'</figcaption>':'')+'</figure>');
      else if(item.type==='table')out.push('<table><thead><tr>'+(item.headers||[]).map(v=>'<th>'+escape(v)+'</th>').join('')+'</tr></thead><tbody>'+(item.rows||[]).map(row=>'<tr>'+row.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
    }
  }
  if(post.faqs?.length){out.push('<h2>Frequently Asked Questions</h2>');for(const faq of post.faqs)out.push('<h3>'+escape(faq.question)+'</h3><p>'+escape(faq.answer)+'</p>');}
  return sanitizeHtml(out.join(''),BLOG_HTML_OPTIONS);
}
