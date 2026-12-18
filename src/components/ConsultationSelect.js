'use client';

import { useEffect, useId, useRef } from 'react';

export const services = ['Digital Marketing', 'Software Development', 'Web Development', 'App Development', 'Video Shoot & Editing'];
export const cities = ['Agra', 'Aligarh', 'Bareilly', 'Delhi', 'Ghaziabad', 'Gurugram', 'Kanpur', 'Lucknow', 'Meerut', 'Moradabad', 'Mumbai', 'Noida', 'Other'];

export default function ConsultationSelect({ name, value, placeholder, options, active, setActive, setValue, allowClear = false }) {
  const expanded = active === name;
  const listId = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const choices = allowClear && value ? ['', ...options] : options;

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setActive('');
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded, setActive]);

  function handleKey(event) {
    if (event.key === 'Escape' && expanded) {
      event.preventDefault();
      setActive('');
      trigger.current.focus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    setActive(name);
    const direction = event.key;
    const current = Number(event.target.dataset.index ?? choices.indexOf(value));
    let next = current;
    if (direction === 'Home') next = 0;
    if (direction === 'End') next = choices.length - 1;
    if (direction === 'ArrowDown') next = Math.min(current + 1, choices.length - 1);
    if (direction === 'ArrowUp') next = Math.max(current - 1, 0);
    requestAnimationFrame(() => root.current?.querySelector(`[data-index="${next}"]`)?.focus());
  }

  return (
    <div ref={root} className="consultation-select-wrap" onKeyDown={handleKey}
      onBlur={(event) => { if (expanded && !event.currentTarget.contains(event.relatedTarget)) setActive(''); }}>
      <input type="hidden" name={name} value={value} />
      <button ref={trigger} type="button" className={`consultation-select-trigger${value ? ' is-selected' : ''}`}
        aria-label={`${placeholder}: ${value || placeholder}`} aria-haspopup="listbox" aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined} onClick={() => setActive(expanded ? '' : name)}>
        <span>{value || placeholder}</span><i aria-hidden="true" />
      </button>
      {expanded && <div id={listId} className="consultation-select-menu" role="listbox" aria-label={placeholder}>
        {choices.map((option, index) => (
          <button key={option} type="button" role="option" data-index={index} aria-selected={value === option}
            className={value === option ? 'is-selected' : ''} onClick={() => {
              trigger.current.focus({ preventScroll: true });
              setValue(option);
              setActive('');
            }}>{option || placeholder}</button>
        ))}
      </div>}
    </div>
  );
}
