const channels = [
  ['SEO', 'globe'], ['Website Marketing', 'website'], ['Social Media Marketing', 'social'], ['PPC Marketing', 'click'],
  ['Content Marketing', 'content'], ['Email Marketing', 'email'], ['Affiliate Marketing', 'affiliate'], ['Video Marketing', 'video'],
];

function ChannelIcon({ type }) {
  const paths = {
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9Z"/></>,
    website: <><rect x="2" y="4" width="20" height="15" rx="2"/><path d="M2 8h20M8 22h8M12 19v3M6 12h5M6 15h8"/></>,
    social: <><path d="m3 11 13-5v12L3 13v-2ZM16 9c3 0 3 6 0 6M7 15l2 5h3l-2-4M19 5l2-2M20 19l2 2"/></>,
    click: <><path d="M12 12V5a2 2 0 0 0-4 0v11l-2-2a2 2 0 0 0-3 3l5 5h7l5-6a2 2 0 0 0-3-3l-2 2v-3a1.5 1.5 0 0 0-3 0ZM5 3 3 1M15 3l2-2M12 1V0"/></>,
    content: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6M7 4V2M17 4V2"/></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    affiliate: <><circle cx="12" cy="12" r="3"/><circle cx="12" cy="3" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="18" r="2"/><path d="M12 5v4M6 17l4-3M18 17l-4-3"/></>,
    video: <><rect x="2" y="4" width="20" height="15" rx="2"/><path d="m10 8 5 3.5-5 3.5V8ZM8 22h8M12 19v3"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
}

export default function MarketingOrbit() {
  return <div className="marketing-orbit" aria-label="Digital marketing channels">
    <div className="marketing-orbit__glow" aria-hidden="true" />
    <div className="marketing-orbit__heading"><span>CONNECTED FOR GROWTH</span><strong>Digital <em>marketing.</em></strong><p>Every channel working together.</p></div>
    <div className="marketing-orbit__channels">{channels.map(([label, icon], index) => <div className="marketing-orbit__item" style={{ '--item-index': index }} key={label}><span className="marketing-orbit__icon"><ChannelIcon type={icon}/></span><span>{label}</span></div>)}</div>
  </div>;
}
