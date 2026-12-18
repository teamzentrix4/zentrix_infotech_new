'use client';
import { useRef, useState } from 'react';
import './seo-table-modal.css';

const tools = [
  { label: 'Bold', text: 'B', command: 'bold' },
  { label: 'Italic', text: 'I', command: 'italic' },
  { label: 'Underline', text: 'U', command: 'underline' },
  { label: 'Strikethrough', text: 'S', command: 'strikeThrough' },
  { label: 'Heading 2', text: 'H', command: 'formatBlock', value: 'h2' },
  { label: 'Bullet list', text: '☷', command: 'insertUnorderedList' },
  { label: 'Numbered list', text: '☷¹', command: 'insertOrderedList' },
  { label: 'Block quote', text: '❞', command: 'formatBlock', value: 'blockquote' },
  { label: 'Code block', text: '〈〉', command: 'formatBlock', value: 'pre' },
  { label: 'Insert table', text: '▦', command: 'table' },
  { label: 'Align left', text: '≡', command: 'justifyLeft' },
  { label: 'Insert link', text: '🔗', command: 'link' },
  { label: 'Insert image', text: '▧', command: 'image' },
  { label: 'Clear formatting', text: 'T×', command: 'removeFormat' },
  { label: 'Undo', text: '↶', command: 'undo' },
  { label: 'Redo', text: '↷', command: 'redo' },
];
function safeUrl(value, image = false) {
  if (!value || /[\u0000-\u001f]/.test(value)) return false;
  if (/^\/(?![\/\\])/.test(value)) return true;
  try { return ['http:', 'https:', ...(image ? [] : ['mailto:'])].includes(new URL(value).protocol); } catch { return false; }
}
export default function SeoEditorToolbar({ activeEditor, inline = false, onToggleHtml, htmlMode = false }) {
  const selection = useRef(null);
  const imageInput = useRef(null);
  const [message, setMessage] = useState('');
  const [tableOpen, setTableOpen] = useState(false);
  const [tableConfig, setTableConfig] = useState({ columns: 3, rows: 3, header: true });
  function openTable() {
    const current = window.getSelection();
    selection.current = current?.rangeCount ? current.getRangeAt(0).cloneRange() : null;
    setTableOpen(true);
  }
  function createTable() {
    const active = activeEditor.current;
    if (!active?.element?.isConnected) { setTableOpen(false); setMessage('Pehle content ya FAQ answer par click karein.'); return; }
    const cols = Math.min(10, Math.max(1, Number(tableConfig.columns) || 1));
    const rows = Math.min(20, Math.max(1, Number(tableConfig.rows) || 1));
    const head = tableConfig.header;
    const row = (index) => `<tr>${Array.from({length: cols}, (_, col) => index === 0 && head ? `<th>Header ${col + 1}</th>` : `<td>Cell (${index + (head ? 1 : 1)}, ${col + 1})</td>`).join('')}</tr>`;
    const html = `<table>${head ? `<thead>${row(0)}</thead>` : ''}<tbody>${Array.from({length: head ? rows - 1 : rows}, (_, i) => row(head ? i + 1 : i)).join('')}</tbody></table><p><br></p>`;
    active.element.focus();
    if (selection.current && active.element.contains(selection.current.commonAncestorContainer)) { const selected = window.getSelection(); selected.removeAllRanges(); selected.addRange(selection.current); }
    document.execCommand('insertHTML', false, html);
    active.onChange(active.element.innerHTML);
    selection.current = null;
    setTableOpen(false);
  }
  function run(tool) {
    const active = activeEditor.current;
    if (!active?.element?.isConnected) { setMessage('Pehle content ya FAQ answer par click karein.'); return; }
    setMessage('');
    let value = tool.value;
    if (tool.command === 'link' || tool.command === 'image') {
      const current = window.getSelection();
      selection.current = current?.rangeCount ? current.getRangeAt(0).cloneRange() : null;
      value = window.prompt(tool.command === 'image' ? 'Image URL (https:// ya /...)' : 'Link URL (https://, mailto: ya /...)');
      if (!value) return;
      if (!safeUrl(value, tool.command === 'image')) { setMessage('Valid URL daalein.'); return; }
    }
    active.element.focus();
    if (selection.current && active.element.contains(selection.current.commonAncestorContainer)) {
      const selected = window.getSelection(); selected.removeAllRanges(); selected.addRange(selection.current);
    }
    selection.current = null;
    if (tool.command === 'table') return openTable();
    else document.execCommand(tool.command === 'link' ? 'createLink' : tool.command === 'image' ? 'insertImage' : tool.command, false, value);
    active.onChange(active.element.innerHTML);
  }
  async function uploadImage(file) {
    const active = activeEditor.current;
    if (!file || !active?.element?.isConnected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 25 * 1024 * 1024) {
      setMessage('Choose a JPG, PNG or WebP image up to 25 MB.');
      return;
    }
    const selected = window.getSelection();
    const savedRange = selected?.rangeCount && active.element.contains(selected.anchorNode)
      ? selected.getRangeAt(0).cloneRange() : null;
    setMessage('Uploading image…');
    try {
      const data = new FormData();
      data.append('file', file);
      const response = await fetch('/api/admin/blog/upload', { method: 'POST', body: data });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error || 'Image upload failed.');
      active.element.focus();
      if (savedRange) {
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(savedRange);
      }
      document.execCommand('insertImage', false, result.url);
      active.onChange(active.element.innerHTML);
      setMessage('');
    } catch (error) {
      setMessage(error.message || 'Image upload failed.');
    }
  }
  return <aside className={inline ? 'seo-inline-toolbar' : 'seo-format-toolbar'} aria-label="Content formatting tools">
    {!inline && <span className="seo-format-label">EDIT</span>}
    {inline && <select aria-label="Text style" title="Text style" disabled={htmlMode} defaultValue="" onChange={e => { if(e.target.value) run({label:'Text style',command:'formatBlock',value:e.target.value}); e.target.value=''; }}><option value="">Heading</option><option value="p">Paragraph</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option><option value="h4">Heading 4</option></select>}
    {tools.map(tool => <button key={tool.label} type="button" title={tool.label} aria-label={tool.label} disabled={htmlMode} onMouseDown={e => e.preventDefault()} onClick={() => run(tool)}>{tool.text}</button>)}
    <button type="button" title="Upload image" aria-label="Upload image" disabled={htmlMode} onMouseDown={e => e.preventDefault()} onClick={() => imageInput.current?.click()}>⇧</button>
    <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => { uploadImage(e.target.files[0]); e.target.value = ''; }} />
    {inline && <button className="seo-html-toggle" type="button" aria-pressed={htmlMode} onMouseDown={e => e.preventDefault()} onClick={onToggleHtml}>⌘ HTML</button>}
    {message && <span className="seo-format-message" role="status">{message}</span>}
    {tableOpen && <div className="seo-table-modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && setTableOpen(false)}><div className="seo-table-modal" role="dialog" aria-modal="true" aria-labelledby="seo-table-title"><div className="seo-table-modal-head"><div><strong id="seo-table-title">▦ &nbsp; Insert Dynamic Table</strong><small>Specify rows, columns, and view the live website UI preview</small></div><button type="button" aria-label="Close" onClick={() => setTableOpen(false)}>×</button></div><div className="seo-table-modal-body"><div className="seo-table-inputs"><label>Columns (Width)<input type="number" min="1" max="10" value={tableConfig.columns} onChange={e => setTableConfig(c => ({...c, columns:e.target.value}))}/><small>1 to 10 columns</small></label><label>Rows (Height)<input type="number" min="1" max="20" value={tableConfig.rows} onChange={e => setTableConfig(c => ({...c, rows:e.target.value}))}/><small>1 to 20 rows</small></label></div><label className="seo-table-header-toggle"><input type="checkbox" checked={tableConfig.header} onChange={e => setTableConfig(c => ({...c, header:e.target.checked}))}/> Include Header Row (Teal Medical Style Header)</label><div className="seo-table-preview-title"><strong>Real Live Page Preview:</strong><b>{tableConfig.rows} Rows × {tableConfig.columns} Columns</b></div><div className="seo-table-preview"><table><tbody>{Array.from({length:Math.min(5, Math.max(1, Number(tableConfig.rows)||1))}, (_, r) => <tr key={r}>{Array.from({length:Math.min(6, Math.max(1, Number(tableConfig.columns)||1))}, (_, c) => r===0 && tableConfig.header ? <th key={c}>Header {c+1}</th> : <td key={c}>Cell ({r+1}, {c+1})</td>)}</tr>)}</tbody></table></div><div className="seo-table-modal-actions"><button type="button" onClick={() => setTableOpen(false)}>Cancel</button><button type="button" className="seo-table-create" onClick={createTable}>＋ Create Table</button></div></div></div></div>}
  </aside>;
}
