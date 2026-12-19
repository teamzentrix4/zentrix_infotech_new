const nodes = [
  { x: 135, y: 85, icon: '⌕', label: 'SEARCH' },
  { x: 220, y: 215, icon: '▥', label: 'ANALYTICS' },
  { x: 340, y: 55, icon: '▤', label: 'CONTENT' },
  { x: 860, y: 65, icon: '◎', label: 'GLOBAL' },
  { x: 980, y: 180, icon: '◔', label: 'INSIGHTS' },
  { x: 850, y: 270, icon: '↗', label: 'GROWTH' },
];

export default function SeoBanner() {
  return (
    <div className="seo-banner" role="img" aria-label="Animated SEO search and analytics network">
      <img className="seo-banner__real-hand" src="/images/seo-upright-hand.webp" alt="" aria-hidden="true" />
      <svg className="seo-banner__network" viewBox="0 0 1100 340" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs><radialGradient id="seoGlow"><stop stopColor="#56e6ef" stopOpacity=".32"/><stop offset="1" stopColor="#56e6ef" stopOpacity="0"/></radialGradient><linearGradient id="seoHand" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d0f9fb"/><stop offset=".48" stopColor="#69adb0"/><stop offset="1" stopColor="#285051"/></linearGradient></defs>
        <ellipse cx="550" cy="170" rx="420" ry="170" fill="url(#seoGlow)" />
        <g className="seo-banner__lines" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M135 85H300l45 40h80M220 215h120l48-35h52M340 55l58 50h60M860 65H750l-50 55h-40M980 180H765l-44-20h-55M850 270H730l-42-55h-35" />
          <path d="M60 145h210l35 22h130M70 178h220l30 25h110M1040 120H800l-32 22H670M1040 222H800l-35-35h-95" opacity=".45" />
          {Array.from({ length: 14 }, (_, i) => { const y = 72 + i * 14; const start = 60 + (i * 47) % 140; const bend = 245 + (i * 23) % 110; return <g key={i} opacity={i % 3 === 0 ? '.45' : '.8'}><path d={`M${start} ${y}h${bend-start}l18 ${i % 2 ? 12 : -12}h${430-bend-18}`} /><path d={`M${1100-start} ${y}h-${bend-start}l-18 ${i % 2 ? 12 : -12}h-${430-bend-18}`} /><circle cx={start} cy={y} r="2" fill="currentColor"/><circle cx={1100-start} cy={y} r="2" fill="currentColor"/></g>; })}
          {nodes.map(({x,y}) => <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />)}
        </g>
        <g className="seo-banner__signals" fill="none" stroke="#eafdfd" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => { const y = 72 + i * 14; const start = 60 + (i * 47) % 140; const bend = 245 + (i * 23) % 110; return <g key={i} style={{ animationDelay: `${i * -.37}s` }}><path d={`M${start} ${y}h${bend-start}l18 ${i % 2 ? 12 : -12}h${430-bend-18}`} /><path d={`M${1100-start} ${y}h-${bend-start}l-18 ${i % 2 ? 12 : -12}h-${430-bend-18}`} /></g>; })}
        </g>
        <g transform="translate(550 170)"><g className="seo-banner__rings" fill="none" stroke="currentColor">
          <circle r="165" strokeDasharray="1 8" opacity=".6"/><circle r="152" strokeWidth="9" strokeDasharray="1 3" opacity=".25"/><circle r="145" opacity=".35"/><circle r="132" strokeDasharray="2 3" opacity=".7"/><circle r="119" strokeWidth="5" strokeDasharray="45 9 8 12"/><circle r="112" strokeDasharray="2 4" opacity=".8"/><circle r="106" opacity=".65"/><circle r="94" strokeDasharray="12 10" opacity=".65"/><circle r="81" opacity=".35"/>
        </g></g>
        <g className="seo-banner__sparks" fill="#d3fafb"><circle cx="418" cy="75" r="2"/><circle cx="696" cy="92" r="2"/><circle cx="375" cy="236" r="1.5"/><circle cx="720" cy="220" r="2"/><circle cx="605" cy="25" r="1.5"/></g>
        {nodes.map(({x,y,icon,label}, i) => <g key={label} className="seo-banner__node" style={{ animationDelay: `${i * -.5}s` }} transform={`translate(${x} ${y})`}><circle r="40" fill="#112223" fillOpacity=".75" stroke="#74edf5" strokeOpacity=".25" strokeWidth="5" strokeDasharray="35 8"/><circle r="31" fill="none" stroke="#74edf5" strokeOpacity=".65"/><circle r="27" fill="none" stroke="#74edf5" strokeOpacity=".22"/><text y="3" textAnchor="middle" fill="#bcf6fb" fontSize="27">{icon}</text><text y="20" textAnchor="middle" fill="#b1dfe2" fontSize="7" fontWeight="700" letterSpacing="1">{label}</text></g>)}
      </svg>
      <div className="seo-banner__center"><span>SEARCH ENGINE OPTIMIZATION</span><strong>SEO</strong><div className="seo-banner__search"><span>SEARCH</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg></div><small>BUILD VISIBILITY · DRIVE GROWTH</small></div>
    </div>
  );
}
