const fs = require('node:fs');
const path = require('node:path');
const {compile,eligible} = require('./compile.cjs');
const root = path.resolve(__dirname,'../../src');
module.exports = function(source) {
  const file = path.relative(root,this.resourcePath).split(path.sep).join('/');
  const banners = () => require('./banners.cjs').readBanners(path.resolve(root,'../public'), f=>this.addDependency(f));
  if (file === 'lib/siteBanners.js') return 'export default '+JSON.stringify(banners().templates)+';';
  if (file === 'lib/siteContentCatalog.js') {
    const catalog = banners().catalog;
    const metadataFile = path.join(root,'lib/siteMetadata.json');
    this.addDependency(metadataFile);
    catalog['Site metadata'] = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(metadataFile,'utf8')))
      .map(([label,value])=>[label,{group:'Site metadata',label,value}]));
    const scan = dir => {
      this.addContextDependency(dir);
      for (const item of fs.readdirSync(dir,{withFileTypes:true})) {
        const absolute = path.join(dir,item.name);
        if(item.isDirectory()) { if (!['admin','api','cms'].includes(item.name)) scan(absolute); continue; }
        const rel = path.relative(root,absolute).split(path.sep).join('/');
        if (!eligible(rel) || !rel.endsWith('.js')) continue;
        this.addDependency(absolute);
        const {fields} = compile(fs.readFileSync(absolute,'utf8'),rel);
        if(Object.keys(fields).length) catalog[rel.slice(0,-3)] = fields;
      }
    };
    scan(root);
    return 'export default '+JSON.stringify(catalog)+';';
  }
  return eligible(file) ? compile(source,file).source : source;
};
