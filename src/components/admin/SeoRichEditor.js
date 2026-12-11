'use client';
import { useEffect, useRef, useState } from 'react';
import sanitizeHtml from 'sanitize-html';
import SeoEditorToolbar from './SeoEditorToolbar';

const options = { allowedTags:['p','br','h2','h3','h4','strong','b','em','i','u','s','strike','code','pre','ul','ol','li','a','blockquote','img','table','thead','tbody','tr','th','td'], allowedAttributes:{a:['href','title'],img:['src','alt']}, allowedSchemes:['http','https','mailto'], allowProtocolRelative:false };

export default function SeoRichEditor({ value, onChange, onActivate, label }) {
  const ref = useRef(null);
  const activeEditor = useRef(null);
  const [htmlMode, setHtmlMode] = useState(false);
  const [htmlValue, setHtmlValue] = useState('');
  useEffect(() => {
    const node = ref.current;
    const safe = sanitizeHtml(value || '', options);
    if (node && node !== document.activeElement && node.innerHTML !== safe) node.innerHTML = safe;
  }, [value, htmlMode]);
  useEffect(() => { activeEditor.current = { element: ref.current, onChange }; }, [onChange, htmlMode]);
  function activate() { document.execCommand('defaultParagraphSeparator', false, 'p'); activeEditor.current = { element: ref.current, onChange }; onActivate(activeEditor.current); }
  function toggleHtml() { if (htmlMode) onChange(sanitizeHtml(htmlValue, options)); else setHtmlValue(value || ''); setHtmlMode(!htmlMode); }
  return <div className="seo-editor-frame"><SeoEditorToolbar activeEditor={activeEditor} inline onToggleHtml={toggleHtml} htmlMode={htmlMode}/>{htmlMode ? <textarea className="seo-html-editor" aria-label={label + ' HTML'} value={htmlValue} onChange={e => setHtmlValue(e.target.value)} onBlur={() => onChange(sanitizeHtml(htmlValue, options))}/> : <div ref={ref} className="seo-rich-editor" contentEditable role="textbox" aria-label={label} aria-multiline="true" suppressContentEditableWarning onFocus={activate} onMouseUp={activate} onKeyUp={activate} onPaste={e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }} onInput={e => { activate(); onChange(e.currentTarget.innerHTML); }}/>}</div>;
}
