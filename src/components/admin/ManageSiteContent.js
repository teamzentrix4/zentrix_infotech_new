'use client';
import { useEffect, useState } from 'react';

const label = s => ({title:'Name / title',metaTitle:'Meta title',metaDescription:'Meta description',metaKeywords:'Meta keywords'}[s] || s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' '));
const groupName = s => {
  if(s.startsWith('lib/servicesData/')) return 'Service · '+label(s.slice('lib/servicesData/'.length));
  if(s.startsWith('components/blog/')) return 'Blog · '+label(s.slice('components/blog/'.length));
  if(s.startsWith('components/projects/')) return 'Project · '+label(s.slice('components/projects/'.length));
  if(s.startsWith('components/services/')) return 'Service · '+label(s.slice('components/services/'.length));
  const names = {
    'lib/servicesData':'Services',
    'lib/projectsData':'Projects',
    'components/ProductsSection':'Home · Products',
    'app/products/page':'Products',
    'app/projects/page':'Projects page',
    'app/services/page':'Services page',
    'app/about/page':'About page',
    'Site metadata':'Site settings',
  };
  if(names[s]) return names[s];
  return label(s.replace(/^app\//,'').replace(/^components\//,'').replace(/\/page$/,'').replaceAll('/',' · '));
};
const categoryFor = s => s.startsWith('lib/servicesData/') || s==='app/services/page' || s==='components/ServicesSection' || s==='components/NavServicesDropdown' || s==='components/services/ServiceDetailTemplate' || s.startsWith('components/services/') ? 'Services'
  : s==='lib/projectsData' || s==='app/projects/page' || s==='components/PortfolioSection' || s==='components/TopProjectsSlider' || s==='components/projects/ProjectDetailTemplate' ? 'Projects'
  : s==='app/products/page' || s==='components/ProductsSection' ? 'Products'
  : s==='Site metadata' ? 'Site settings'
  : s.startsWith('Banners/') ? 'Service banners'
  : s.startsWith('app/') ? 'Pages'
  : 'Home and shared sections';
const display = v => typeof v === 'string' ? v : v?.title || v?.name || v?.q || (Array.isArray(v) && v.find(s=>typeof s==='string')) || '';
function ListItem({title,children}) {
  const [open,setOpen] = useState(false);
  return <details onToggle={e=>setOpen(e.currentTarget.open)}><summary>{title}</summary>{open && children}</details>;
}
function ValueEditor({name,value,template=value,tuple=false,onChange}) {
  if (Array.isArray(value)) {
    const reorder = (i,j) => { const next = [...value]; [next[i],next[j]] = [next[j],next[i]]; onChange(next); };
    return <fieldset><legend>{label(name)}</legend>{value.map((item,i)=><ListItem key={i} title={(i+1)+'. '+String(display(item)).slice(0,90)}>
      <ValueEditor name={'Item '+(i+1)} value={item} template={template[i] ?? template[0]} tuple={Array.isArray(item)} onChange={v=>onChange(value.map((x,j)=>j===i?v:x))}/>
      {!tuple && <div className="cms-actions"><button type="button" disabled={!i} onClick={()=>reorder(i,i-1)}>Move up</button><button type="button" disabled={i===value.length-1} onClick={()=>reorder(i,i+1)}>Move down</button><button type="button" onClick={()=>onChange([...value.slice(0,i+1),structuredClone(item),...value.slice(i+1)])}>Duplicate</button><button type="button" disabled={name==='INSTAGRAM_PROFILES' && value.length===1} onClick={()=>onChange(value.filter((_,j)=>j!==i))}>Remove</button></div>}
    </ListItem>)}{!tuple && template.length>0 && <button type="button" onClick={()=>onChange([...value,structuredClone(template[0])])}>Add item</button>}</fieldset>;
  }
  if (value && typeof value === 'object') return <fieldset><legend>{label(name)}</legend>{Object.entries(value).map(([k,v])=><ValueEditor key={k} name={k} value={v} template={template?.[k] ?? v} onChange={next=>onChange({...value,[k]:next})}/>)}</fieldset>;
  if(typeof value==='boolean') return <label><input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)}/>{label(name)}</label>;
  if(typeof value==='number') return <label>{label(name)}<input type="number" value={value} onChange={e=>onChange(Number(e.target.value))}/></label>;
  return <label>{label(name)}<textarea rows={Math.min(8,Math.max(2,Math.ceil(value.length/85)))} value={value} onChange={e=>onChange(e.target.value)}/></label>;
}

export default function ManageSiteContent({ initialCategory = 'Home and shared sections' }) {
  const [data,setData] = useState(null), [category,setCategory] = useState(initialCategory), [group,setGroup] = useState('components/HeroSection');
  const [search,setSearch] = useState(''), [active,setActive] = useState(null), [draft,setDraft] = useState(null);
  const [message,setMessage] = useState(''), [busy,setBusy] = useState(false);
  async function load() {
    setMessage('');
    try { const r=await fetch('/api/admin/site-content',{cache:'no-store'}), body=await r.json(); if(!r.ok) throw Error(body.error); setData(body); }
    catch(e) {setMessage(e.message || 'Could not load content.');}
  }
  useEffect(()=>{load();},[]);
  useEffect(()=>{setCategory(initialCategory);setSearch('');setActive(null);},[initialCategory]);
  const rows = data ? Object.entries(data.catalog).flatMap(([section,fields])=>Object.entries(fields).map(([id,f])=>({...f,id,section,current:data.overrides[section]?.[id] ?? f.value}))) : [];
  const groups = [...new Set(rows.map(r=>r.group))].sort((a,b)=>groupName(a).localeCompare(groupName(b)));
  const categories = [...new Set(rows.map(r=>categoryFor(r.group)))];
  const preferredGroup = {
    Services: g=>g.startsWith('lib/servicesData/'),
    Products: g=>g==='app/products/page',
    Projects: g=>g==='lib/projectsData',
    'Home and shared sections': g=>g==='components/HeroSection',
  }[category];
  const categoryGroups = groups.filter(g=>categoryFor(g)===category).sort((a,b)=>Number(preferredGroup?.(b))-Number(preferredGroup?.(a)) || groupName(a).localeCompare(groupName(b)));
  useEffect(() => { if(categoryGroups.length && !categoryGroups.includes(group)) setGroup(categoryGroups[0]); }, [category, categoryGroups.join('|'), group]);
  const filtered=rows.filter(r=>search.trim() ? (groupName(r.group)+' '+r.label+' '+JSON.stringify(r.current)).toLowerCase().includes(search.trim().toLowerCase()) : r.group===group);
  function edit(r) {setActive(r);setDraft(structuredClone(r.current));setMessage('');}
  function addRecord() {
    const list = filtered.find(r=>Array.isArray(r.current) && r.current.length && r.current[0] && typeof r.current[0]==='object');
    if (!list) return;
    const next = structuredClone(list.current);
    next.push(structuredClone(next[0]));
    setActive(list);setDraft(next);setMessage('');
  }
  async function save() {
    setBusy(true);setMessage('');
    try {
      const response=await fetch('/api/admin/site-content',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({section:active.section,field:active.id,previous:active.current,value:draft})});
      const body=await response.json(); if(!response.ok) throw Error(body.error);
      setData({...data,overrides:{...data.overrides,[active.section]:{...data.overrides[active.section],[active.id]:draft}}});
      setActive(null);setMessage('Published. Open the website to see your changes.');
    } catch(e) {setMessage(e.message || 'Could not publish changes.');} finally {setBusy(false);}
  }
  return <section className="admin-section site-content-editor"><h1>Website content</h1>
    <p>Edit page text, links, media and lists. Publishing updates the public website.</p>
    {message && <p role="status">{message}</p>}
    {!data ? <button onClick={load}>{message?'Retry':'Loading content…'}</button> : active ? <>
      <h2>{groupName(active.group)}</h2><p>Fill in each field, then publish to update this content on the website.</p><ValueEditor name={active.label} value={draft} template={active.value} onChange={setDraft}/>
      <div className="cms-actions"><button disabled={busy} onClick={save}>{busy?'Publishing…':'Publish changes'}</button><button disabled={busy} onClick={()=>setDraft(structuredClone(active.value))}>Restore default</button><button disabled={busy} onClick={()=>setActive(null)}>Cancel</button></div></> : <>
      {data.warning && <p className="website-feedback is-error" role="status">{data.warning}</p>}
      <div className="cms-list-heading"><h2>{category}</h2>{filtered.some(r=>Array.isArray(r.current) && r.current.length && r.current[0] && typeof r.current[0]==='object') && <button type="button" onClick={addRecord}>+ Add {category==='Products'?'product':category==='Projects'?'project':'item'}</button>}</div>
      <label>Website section<select value={category} onChange={e=>{const next=e.target.value;setCategory(next);setGroup(groups.find(g=>categoryFor(g)===next) || '');setSearch('');}}>{categories.map(g=><option key={g}>{g}</option>)}</select></label>
      {categoryGroups.length>1 && <label>Choose a page or section<select value={group} onChange={e=>{setGroup(e.target.value);setSearch('');}}>{categoryGroups.map(g=><option key={g} value={g}>{groupName(g)}</option>)}</select></label>}
      <label>Search this section<input type="search" placeholder={'Search '+category.toLowerCase()} value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <div className="cms-table-wrap"><table className="cms-table"><thead><tr><th>Section</th><th>Content preview</th><th>Action</th></tr></thead><tbody>{filtered.slice(0,150).map(r=><tr key={r.section+r.id}><td>{groupName(r.group)} · {label(r.displayLabel || r.label)}</td><td>{String(display(r.current) || (Array.isArray(r.current)?r.current.length+' items':r.label)).slice(0,180)}</td><td><button type="button" onClick={()=>edit(r)}>Open / Edit</button></td></tr>)}</tbody></table></div>
      {!filtered.length && <p>No matching content.</p>}{filtered.length>150 && <p>Showing 150 matches. Narrow your search to find more.</p>}
    </>}
  </section>;
}
