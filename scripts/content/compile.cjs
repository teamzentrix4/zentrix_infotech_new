const path = require('node:path');
const { createHash } = require('node:crypto');
const { parse } = require('next/dist/compiled/babel/parser');

const shared = {
  projectsData: ['projectsData', 'ALL_PROJECTS'],
  servicesData: ['servicesData'],
  NavServicesDropdown: ['servicesNavConfig'],
};
const attributes = new Set(['href','src','poster','alt','placeholder','title','aria-label','label','heading','description','badge','intro','subtitle','buttonText']);
const properties = /^(?:name|label|title|heading|headline|tagline|category|timeline|engagement|deliverables|outcome|image|src|alt|ctaText|ctaHref|quote|shortDesc|description|desc|text|href|url|liveUrl|value|question|answer|q|a|step|tag|cover|heroImage|year|intro|role|handle|initials|badge|subtitle|summary|content|body|caption|buttonText)$/i;
const collections = new Set('projectRecords productsList productsFaqs projectsFaqs servicesFaqs servicesList servicesNavConfig navItems services socials socialLinks cities availableServices sliderImages clientLogos steps faqs phases industries milestones capabilities values col1Reviews col2Reviews col3Reviews DEFAULT_PROJECTS VIDEO_SLOTS INSTAGRAM_PROFILES offerings reasons channels platforms metrics nodes rows data'.split(' '));

function literal(n) {
  if (!n) throw Error();
  if (['StringLiteral','NumericLiteral','BooleanLiteral'].includes(n.type)) return n.value;
  if (n.type === 'ArrayExpression') return n.elements.map(literal);
  if (n.type === 'ObjectExpression') return Object.fromEntries(n.properties.map(p => {
    if (p.type !== 'ObjectProperty' || p.computed) throw Error();
    return [p.key.name ?? p.key.value, literal(p.value)];
  }));
  throw Error();
}

function eligible(file) {
  return /^(components\/(?!admin\/|cms\/|ConsultationSelect\.js$)|lib\/(?:projectsData|servicesData)\.js$|app\/(?!admin\/|api\/)(?:.*\/page|not-found)\.js$)/.test(file)
    && !/^(app\/(?:projects\/\[slug\]|blog\/\[slug\]|products\/\[slug\]|\[\.\.\.slug\]|moradabad|cities\/(?:moradabad|\[slug\])|bareilly|bareilly\/\[slug\])\/page|components\/SiteChrome)\.js$/.test(file);
}

function compile(source, file) {
  const ast = parse(source, {sourceType:'module', plugins:['jsx']}).program;
  const fields = {}, edits = [], imports = [], dependencies = [], outputs = [];
  const scope = file.replace(/\.js$/, '');
  const moduleName = path.basename(scope);
  const dataExports = shared[moduleName] || [];
  function field(n, group, label, value, jsx, displayLabel = label) {
    let id = createHash('sha256').update(JSON.stringify([group,label,typeof value === 'object' ? null : value])).digest('hex').slice(0,16);
    if (fields[id] && JSON.stringify(fields[id].value) !== JSON.stringify(value)) {
      id = createHash('sha256').update(id+JSON.stringify(value)).digest('hex').slice(0,16);
    }
    fields[id] = {group, label, displayLabel, value};
    const fallback = jsx || typeof value === 'string' ? JSON.stringify(value) : source.slice(n.start,n.end);
    const expr = `(__fields[${JSON.stringify(id)}] ?? ${fallback})`;
    edits.push([n.start,n.end,jsx ? '{'+expr+'}' : expr]);
  }
  function walk(n, parent, group, inData = false) {
    if (!n?.type) return;
    const key = n.key?.name ?? n.key?.value;
    if (n.type === 'AssignmentPattern' && /^(?:description|title|badgeText|headingWord\d+|src|placeholder)$/.test(n.left.name) && n.right.type === 'StringLiteral') {
      field(n.right,group,n.left.name,n.right.value,false); return;
    }
    if (n.type === 'ObjectProperty' && group === scope && ['servicesData','projectsData'].includes(moduleName)) group += '/' + key;
    if (n.type === 'ObjectProperty' && moduleName === 'servicesData' && group.startsWith(scope + '/') && key === 'title' && n.value.type === 'StringLiteral') {
      field(n.value, group, 'Text', n.value.value, false, 'Name / title'); return;
    }
    if (n.type === 'ObjectProperty' && ['metaTitle','metaDescription','metaKeywords'].includes(key) && n.value.type === 'StringLiteral') {
      field(n.value, group, key, n.value.value, false); return;
    }
    if (n.type === 'VariableDeclarator' && collections.has(n.id.name) && ['ArrayExpression','ObjectExpression'].includes(n.init?.type)) {
      try { const value = literal(n.init); if (Object.keys(value).length) { field(n.init, group, n.id.name, value, false); return; } } catch {}
    }
    if (n.type === 'CallExpression' && ['setError','alert'].includes(n.callee?.name) || n.type==='NewExpression' && n.callee?.name==='Error') {
      for (const arg of n.arguments) walk(arg,n,group,true);
      return;
    }
    if (n.type === 'ObjectProperty' && moduleName === 'servicesData' && ['tags','toc','whatWeDeliver','ourProcess','previousWork','metrics'].includes(key) && n.value.type==='ArrayExpression') {
      try { field(n.value,group,key,literal(n.value),false); return; } catch {}
    }
    if (n.type === 'JSXText') {
      const lines = n.value.replace(/\t/g,' ').split(/\r?\n/);
      const value = lines.map((s,i) => (i ? s.trimStart() : s)).map((s,i) => i < lines.length-1 ? s.trimEnd() : s).filter(Boolean).join(' ');
      if (value.trim()) field(n,group,'Text',value,true);
      return;
    }
    if (n.type === 'JSXAttribute') {
      const label = n.name.name;
      if ((attributes.has(label) || /^(?:badgeText|headingWord\d+)$/.test(label)) && n.value?.type === 'StringLiteral' && n.value.value) field(n.value,group,label,n.value.value,true);
      else if (attributes.has(label)) walk(n.value,n,group,true);
      return;
    }
    if (n.type === 'StringLiteral' && n.value.trim() && (inData || parent?.type === 'JSXExpressionContainer')) {
      field(n,group,'Text',n.value,false); return;
    }
    if (n.type === 'ObjectProperty') {
      walk(n.value,n,group,properties.test(key) || ['tags','features','paragraphs','bullets','topics'].includes(key)); return;
    }
    if (n.type === 'ConditionalExpression') {
      walk(n.consequent,n,group,inData || parent?.type==='JSXExpressionContainer');
      walk(n.alternate,n,group,inData || parent?.type==='JSXExpressionContainer'); return;
    }
    for (const v of Object.values(n)) {
      if (Array.isArray(v)) v.forEach(child => walk(child,n,group,inData || n.type==='ArrayExpression' && parent?.type==='MemberExpression' && parent.property?.name==='map'));
      else if (v?.type) walk(v,n,group,inData && ['ArrayExpression','JSXExpressionContainer','LogicalExpression'].includes(n.type));
    }
  }
  for (const n of ast.body) {
    if (n.type === 'ImportDeclaration') {
      const dep = path.basename(n.source.value);
      const items = n.specifiers.map(s=>s.imported?.name);
      if (shared[dep] && items.some(name=>shared[dep].includes(name))) {
        imports.push(`import { useContentModule as use${dep} } from ${JSON.stringify(n.source.value)};`);
        dependencies.push({dep,items});
      } else imports.push(source.slice(n.start,n.end));
      edits.push([n.start,n.end,'']); continue;
    }
    if (n.type.startsWith('Export')) {
      if (!n.declaration) return {source, fields:{}};
      const name = n.declaration.id?.name;
      if (name) outputs.push({name,default:n.type==='ExportDefaultDeclaration'});
      edits.push([n.start,n.declaration.start,'']);
    }
    walk(n,null,scope);
  }
  if (!Object.keys(fields).length && !dependencies.length && !dataExports.length) return {source,fields};
  let body = source;
  for (const [start,end,replacement] of edits.sort((a,b)=>b[0]-a[0])) body = body.slice(0,start)+replacement+body.slice(end);
  const componentExports = outputs.map(({name,default:isDefault}) =>
    `export ${isDefault?'default ':''}function ${name}(props) { const Component = useContentModule().${name}; return <Component {...props} />; }`);
  const deps = dependencies.map(d=>'module'+d.dep);
  const code = [
    "'use client';", ...imports,
    "import { useMemo as useContentMemo } from 'react';",
    "import { useSectionOverrides } from '@/components/cms/SiteContent';",
    `function buildModule(__fields, ${dependencies.map(d=>'{'+d.items.join(',')+'}').join(',')}) {`,
    body, `return { ${[...outputs.map(o=>o.name),...dataExports].join(',')} }; }`,
    `${dataExports.length?'export ':''}function useContentModule() {`,
    `const fields = useSectionOverrides(${JSON.stringify(scope)});`,
    ...dependencies.map(d=>`const module${d.dep} = use${d.dep}();`),
    `return useContentMemo(() => buildModule(fields, ${deps.join(',')}), [fields, ${deps.join(',')}]); }`,
    ...componentExports
  ].join('\n');
  return {source:code,fields};
}
module.exports = {compile,eligible};
