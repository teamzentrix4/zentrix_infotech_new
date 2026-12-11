'use client';
import { useRef, useState } from 'react';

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
  const [message, setMessage] = useState('');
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
    if (tool.command === 'table') document.execCommand('insertHTML', false, '<table><tbody><tr><th>Heading</th><th>Heading</th></tr><tr><td>Content</td><td>Content</td></tr></tbody></table><p><br></p>');
    else document.execCommand(tool.command === 'link' ? 'createLink' : tool.command === 'image' ? 'insertImage' : tool.command, false, value);
    active.onChange(active.element.innerHTML);
  }
  return <aside className={inline ? 'seo-inline-toolbar' : 'seo-format-toolbar'} aria-label="Content formatting tools">
    {!inline && <span className="seo-format-label">EDIT</span>}
    {tools.map(tool => <button key={tool.label} type="button" title={tool.label} aria-label={tool.label} disabled={htmlMode} onMouseDown={e => e.preventDefault()} onClick={() => run(tool)}>{tool.text}</button>)}
    {inline && <button className="seo-html-toggle" type="button" aria-pressed={htmlMode} onMouseDown={e => e.preventDefault()} onClick={onToggleHtml}>⌘ HTML</button>}
    {message && <span className="seo-format-message" role="status">{message}</span>}
  </aside>;
}
