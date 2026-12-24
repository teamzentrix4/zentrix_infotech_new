'use client';
import { useEffect, useState } from 'react';

import { label, groupName, categoryFor } from '@/lib/siteContentLabels';
import useServerList from '@/hooks/useServerList';
import ListPagination, {ListSkeleton} from '@/components/data/ListPagination';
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
  const [category,setCategory] = useState(initialCategory), [group,setGroup] = useState('components/HeroSection');
  const [active,setActive] = useState(null), [draft,setDraft] = useState(null);
  const [message,setMessage] = useState(''), [busy,setBusy] = useState(false);
  const list=useServerList('/api/admin/site-content',{initial:{sortBy:'name',sortOrder:'asc'},params:{category,group}});
  const data=list.data,search=list.query.search,setSearch=search=>list.setQuery({search}),load=list.reload;
  const groups=data?.groups||[],categories=data?.categories||[],filtered=data?.rows||[];
  useEffect(()=>{setCategory(initialCategory);setSearch('');setActive(null);},[initialCategory]);
  const preferredGroup = {
    Services: g=>g.startsWith('lib/servicesData/'),
    Products: g=>g==='app/products/page',
    Projects: g=>g==='lib/projectsData',
    'Home and shared sections': g=>g==='components/HeroSection',
  }[category];
  const categoryGroups = groups.filter(g=>categoryFor(g)===category).sort((a,b)=>Number(preferredGroup?.(b))-Number(preferredGroup?.(a)) || groupName(a).localeCompare(groupName(b)));
  useEffect(() => { if(categoryGroups.length && !categoryGroups.includes(group)) setGroup(categoryGroups[0]); }, [category, categoryGroups.join('|'), group]);
  useEffect(()=>{list.setQuery({page:1});},[category,group]);
  async function edit(r,add=false) {
    setMessage('');setBusy(true);
    try {
      const response=await fetch('/api/admin/site-content?'+new URLSearchParams({section:r.section,field:r.id}),{cache:'no-store'}),body=await response.json();
      if(!response.ok)throw Error(body.error);
      const row=body.row,next=structuredClone(row.current);
      if(add&&Array.isArray(next)&&next.length)next.push(structuredClone(next[0]));
      setActive(row);setDraft(next);
    }catch(e){setMessage(e.message);}finally{setBusy(false);}
  }
  function addRecord(){const row=filtered.find(r=>r.canAdd);if(row)edit(row,true);}
  async function save() {
    setBusy(true);setMessage('');
    try {
      const response=await fetch('/api/admin/site-content',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({section:active.section,field:active.id,previous:active.current,value:draft})});
      const body=await response.json(); if(!response.ok) throw Error(body.error);
      list.reload();
      setActive(null);setMessage('Published. Open the website to see your changes.');
    } catch(e) {setMessage(e.message || 'Could not publish changes.');} finally {setBusy(false);}
  }
  return <section className="admin-section site-content-editor"><h1>Website content</h1>
    <p>Edit page text, links, media and lists. Publishing updates the public website.</p>
    {message && <p role="status">{message}</p>}{list.error&&<p role="alert">{list.error}<button onClick={load}>Retry</button></p>}
    {!data ? (list.loading?<ListSkeleton />:null) : active ? <>
      <h2>{groupName(active.group)}</h2><p>Fill in each field, then publish to update this content on the website.</p><ValueEditor name={active.label} value={draft} template={active.value} onChange={setDraft}/>
      <div className="cms-actions"><button disabled={busy} onClick={save}>{busy?'Publishing…':'Publish changes'}</button><button disabled={busy} onClick={()=>setDraft(structuredClone(active.value))}>Restore default</button><button disabled={busy} onClick={()=>setActive(null)}>Cancel</button></div></> : <>
      {data.warning && <p className="website-feedback is-error" role="status">{data.warning}</p>}
      <div className="cms-list-heading"><h2>{category}</h2>{filtered.some(r=>r.canAdd) && <button type="button" onClick={addRecord}>+ Add {category==='Products'?'product':category==='Projects'?'project':'item'}</button>}</div>
      <label>Website section<select value={category} onChange={e=>{const next=e.target.value;setCategory(next);setGroup(groups.find(g=>categoryFor(g)===next) || '');setSearch('');}}>{categories.map(g=><option key={g}>{g}</option>)}</select></label>
      {categoryGroups.length>1 && <label>Choose a page or section<select value={group} onChange={e=>{setGroup(e.target.value);setSearch('');}}>{categoryGroups.map(g=><option key={g} value={g}>{groupName(g)}</option>)}</select></label>}
      <label>Search this section<input type="search" placeholder={'Search '+category.toLowerCase()} value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <div className="cms-table-wrap"><table className="cms-table"><thead><tr><th>Section</th><th>Content preview</th><th>Action</th></tr></thead><tbody>{(!list.loading&&!list.error?filtered:[]).map(r=><tr key={r.section+r.id}><td>{groupName(r.group)} · {label(r.displayLabel || r.label)}</td><td>{r.preview}</td><td><button type="button" disabled={busy} onClick={()=>edit(r)}>Open / Edit</button></td></tr>)}</tbody></table></div>
      {list.loading?<ListSkeleton />:!filtered.length&&<p>No matching content.</p>}<ListPagination pagination={list.pagination} onChange={list.setQuery} loading={list.loading}/>
    </>}
  </section>;
}
