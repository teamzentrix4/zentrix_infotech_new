const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { parseDocument } = require('htmlparser2');

function readBanners(dir, track) {
  const templates = {}, catalog = {};
  for (const name of fs.readdirSync(dir).filter(n => /^[a-z0-9-]+banner[a-z0-9-]*\.html$/.test(n))) {
    const file = path.join(dir,name);
    track(file);
    const html = fs.readFileSync(file,'utf8');
    const scope = 'Banners/'+name.slice(0,-5), fields = {}, slots = [];
    function slot(start,end,label,value) {
      const id = createHash('sha256').update(label+'\n'+value).digest('hex').slice(0,16);
      fields[id] = {group:scope,label,value};
      slots.push({start,end,id});
    }
    function visit(node) {
      if (['script','style','comment'].includes(node.type)) return;
      if (node.type==='text' && node.data.trim() && node.parent?.attribs?.['data-count'] === undefined) {
        slot(node.startIndex,node.endIndex+1,'Text',node.data);
      }
      if (node.attribs) {
        const tag = html.slice(node.startIndex,html.indexOf('>',node.startIndex)+1);
        const attr = /\s(data-count|data-suffix|src|href|alt|title|aria-label)\s*=\s*(["'])(.*?)\2/gis;
        for (const m of tag.matchAll(attr)) {
          const key = m[1].toLowerCase(), start = node.startIndex+m.index+m[0].length-1-m[3].length;
          if (node.attribs[key]) slot(start,start+m[3].length,key,node.attribs[key]);
        }
      }
      node.children?.forEach(visit);
    }
    visit(parseDocument(html,{withStartIndices:true,withEndIndices:true}));
    templates[name] = {scope,html,slots:slots.sort((a,b)=>b.start-a.start)};
    catalog[scope] = fields;
  }
  return {templates,catalog};
}
module.exports = {readBanners};
