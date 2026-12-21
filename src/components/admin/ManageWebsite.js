'use client';
import { useEffect,useState } from 'react';
import './website-editor.css';
const defaults={home:{heroTitle:'We Transform Your Ideas For Websites And Apps Into Reality',heroDescription:'We specialize in crafting a unique digital presence that helps businesses grow and stand out in their industries',sliderImages:[{src:'/images/slider/buyzaar_mart.webp',alt:'Buyzaar Mart'},{src:'/images/slider/ps_decor.webp',alt:'PS Decor'},{src:'/images/slider/mt_boss.webp',alt:'MT Boss'},{src:'/images/slider/jigyasa_hospital.webp',alt:'Jigyasa Hospital'},{src:'/images/slider/vasterior.webp',alt:'Vasterior'},{src:'/images/slider/kairvi_resort.webp',alt:'Kairvi Resort'},{src:'/images/slider/herbsfox.webp',alt:'HerbsFox'},{src:'/images/slider/balprada_ashram.webp',alt:'Balprada Ashram'},{src:'/images/slider/oracle_eye_hospital.webp',alt:'Oracle Eye Hospital'},{src:'/images/slider/pritha_healthcare.webp',alt:'Pritha Healthcare'},{src:'/images/slider/alluring_glimpses.webp',alt:'Alluring Glimpses'},{src:'/images/slider/kdedu.webp',alt:'KDEDU'}],clientLogos:[{src:'/images/clients/client_norm_02.png',alt:'Alluring'},{src:'/images/clients/client_norm_03.png',alt:'Balprada'},{src:'/images/clients/client_norm_04.png',alt:'Buyzaar'},{src:'/images/clients/client_norm_05.png',alt:'Kailash Fort Resort'},{src:'/images/clients/client_norm_06.png',alt:'Herbsfox'},{src:'/images/clients/client_norm_07.png',alt:'IMA'},{src:'/images/clients/client_norm_09.png',alt:'Client 10'},{src:'/images/clients/client_norm_10.png',alt:'Client 11'},{src:'/images/clients/client_norm_11.png',alt:'Client 12'},{src:'/images/clients/client_norm_12.png',alt:'MT Boss'},{src:'/images/clients/client_norm_13.png',alt:'PS Decor'},{src:'/images/clients/client_norm_14.png',alt:'Southern Palate'},{src:'/images/clients/client_norm_15.png',alt:'Suzuki'},{src:'/images/clients/client_norm_16.png',alt:'Vasterior'},{src:'/images/clients/client_norm_17.png',alt:'Client 19'},{src:'/images/clients/client_norm_18.png',alt:'Intirio'},{src:'/images/clients/client_norm_19.png',alt:'SS Metals'},{src:'/images/clients/client_norm_20.png',alt:'Indraprastha Gas'},{src:'/images/clients/client_norm_21.png',alt:'Jyoti Hydraulic'}]},services:{heading:'Here’s What We Can Do For You.',description:'From websites and apps to custom software, we’re here to help you build a stronger digital presence and grow your business online.'},products:{heading:'Here’s What We’ve Been Building',description:'We build products around real problems and turn them into simple, thoughtful experiences people enjoy using.',items:[]},projects:{heading:'',description:''},blog:{heading:'',description:''},about:{heading:'',description:''},contact:{heading:'',description:''},faq:{heading:'',description:'',items:[]},testimonials:{heading:'',description:'',items:[]}};
function MediaList({title,items,onChange}){const change=(i,key,value)=>onChange(items.map((x,n)=>n===i?{...x,[key]:value}:x));return <div className="website-media"><h2>{title}</h2>{items.map((item,i)=><article key={i}><div className="website-media-preview">{item.src?<img src={item.src} alt={item.alt||''}/>:<span>No image</span>}</div><div><label>Image URL<input value={item.src||''} placeholder="/images/..." onChange={e=>change(i,'src',e.target.value)}/></label><label>Alt text<input value={item.alt||''} placeholder="Describe this image" onChange={e=>change(i,'alt',e.target.value)}/></label></div><button type="button" className="website-remove" onClick={()=>onChange(items.filter((_,n)=>n!==i))}>Remove</button></article>)}<button type="button" className="employee-create" onClick={()=>onChange([...items,{src:'',alt:''}])}>+ Add image</button></div>}
function ServiceCards({items,onChange}){const change=(i,key,value)=>onChange(items.map((x,n)=>n===i?{...x,[key]:value}:x));return <div className="website-media"><h2>Service cards</h2>{items.map((item,i)=><article key={i}><div><label>Service name<input value={item.title||''} onChange={e=>change(i,'title',e.target.value)}/></label><label>Description<textarea value={item.description||''} onChange={e=>change(i,'description',e.target.value)}/></label><label>Service URL<input value={item.href||''} onChange={e=>change(i,'href',e.target.value)}/></label><label>Image URL<input value={item.image||''} onChange={e=>change(i,'image',e.target.value)}/></label></div><button type="button" className="website-remove" onClick={()=>onChange(items.filter((_,n)=>n!==i))}>Remove</button></article>)}<button type="button" className="employee-create" onClick={()=>onChange([...items,{title:'',description:'',href:'/services/',image:''}])}>+ Add service</button></div>}
export default function ManageWebsite({section='home'}) {
  const [data,setData]=useState(defaults[section]||{});
  const [status,setStatus]=useState('published');
  const [error,setError]=useState('');
  const [saved,setSaved]=useState(false);
  const [busy,setBusy]=useState(false);

  useEffect(()=>{
    let active=true;
    setError('');
    setSaved(false);
    setData(defaults[section]||{});
    fetch('/api/admin/website?section='+section,{cache:'no-store'})
      .then(async response=>{
        const result=await response.json();
        if(!response.ok) throw new Error(result.error||'Could not load this section.');
        if(!active) return;
        if(result.content?.data&&Object.keys(result.content.data).length) setData({...defaults[section],...result.content.data});
        setStatus(result.content?.status||'published');
      })
      .catch(problem=>{if(active)setError(problem.message||'Could not load content.');});
    return ()=>{active=false;};
  },[section]);

  const change=(key,value)=>{setData(current=>({...current,[key]:value}));setSaved(false);};
  const save=async()=>{
    setBusy(true);setError('');setSaved(false);
    try {
      const response=await fetch('/api/admin/website',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({section,data,status})});
      const result=await response.json();
      if(!response.ok) throw new Error(result.error||'Could not save content.');
      setSaved(true);
    } catch(problem) {setError(problem.message||'Could not save content.');}
    finally {setBusy(false);}
  };
  const name=section==='faq'?'FAQ':section==='home'?'Home':section[0].toUpperCase()+section.slice(1);
  const headingKey=section==='home'?'heroTitle':'heading';
  const descriptionKey=section==='home'?'heroDescription':'description';

  return <section className="admin-section website-content-page">
    <header className="website-editor-heading">
      <div><p className="admin-kicker">WEBSITE CONTENT</p><h1>{name}</h1><p>Update this section and publish it to your website.</p></div>
      <span className={'website-status '+(status==='published'?'is-published':'is-draft')}>{status==='published'?'Published':'Draft'}</span>
    </header>
    {error&&<p className="website-feedback is-error" role="alert">{error}</p>}
    {saved&&<p className="website-feedback is-saved" role="status">Changes saved successfully.</p>}
    <div className="website-editor">
      <section className="website-form-card">
        <div className="website-card-heading"><h2>Section details</h2><p>Change the heading and description shown on this page.</p></div>
        <label>Heading<input value={data[headingKey]||''} onChange={e=>change(headingKey,e.target.value)}/></label>
        <label>Description<textarea rows="4" value={data[descriptionKey]||''} onChange={e=>change(descriptionKey,e.target.value)}/></label>
      </section>
      {section==='home'&&<section className="website-form-card"><MediaList title="Homepage project images" items={data.sliderImages||[]} onChange={items=>change('sliderImages',items)}/></section>}
      {section==='home'&&<section className="website-form-card"><MediaList title="Client logos" items={data.clientLogos||[]} onChange={items=>change('clientLogos',items)}/></section>}
      {section==='products'&&<section className="website-form-card"><div className="website-card-heading"><h2>Products</h2><p>Manage product cards shown in this section.</p></div><ServiceCards items={data.items||[]} onChange={items=>change('items',items)}/></section>}
      <footer className="website-editor-footer">
        <label>Visibility<select value={status} onChange={e=>setStatus(e.target.value)}><option value="published">Published</option><option value="draft">Draft</option></select></label>
        <button className="employee-create" onClick={save} disabled={busy}>{busy?'Saving…':'Save changes'}</button>
      </footer>
    </div>
  </section>;
}
