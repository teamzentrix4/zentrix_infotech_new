const platforms = [
  ['Google Ads', '#4285f4', 'G', 'ROAS 4.2x'], ['Meta Ads', '#0866ff', 'M', 'ROAS 3.6x'],
  ['YouTube Ads', '#e8222f', 'Y', 'CPV ₹0.03'], ['Pinterest Ads', '#d6233c', 'P', 'CTR 1.8%'],
  ['LinkedIn Ads', '#0a66c2', 'in', 'CPL ₹18'], ['TikTok Ads', '#e8325c', 'T', 'CTR 2.4%'],
  ['Microsoft Ads', '#0094d9', 'B', 'ROAS 3.1x'], ['Snapchat Ads', '#c9a400', 'S', 'CPC ₹0.42'],
];

export default function AdsManagementBanner() {
  return <div className="ads-hub" role="img" aria-label="Ads management hub connecting eight advertising platforms. Metrics shown are illustrative.">
    <svg viewBox="0 0 1000 562.5" aria-hidden="true">
      <defs><radialGradient id="ads-hub-gradient" cx="35%" cy="30%" r="85%"><stop stopColor="#a98aff"/><stop offset="1" stopColor="#4b2f9b"/></radialGradient></defs>
      {platforms.map((item, i) => { const right = i >= 4; const y = [110, 224, 338, 452][i % 4]; const path = `M${right ? 780 : 220},${y} C${right ? 660 : 340},${y} ${right ? 620 : 380},281 500,281`; return <g key={item[0]}><path className="ads-hub__wire" d={path}/><path className="ads-hub__flow" d={path} style={{ animationDelay: `${i * -.35}s` }}/><circle className="ads-hub__particle" r="5"><animateMotion dur={`${2.6 + (i % 4) * .25}s`} begin={`${i * .4}s`} repeatCount="indefinite" path={path}/></circle></g>; })}
      <circle className="ads-hub__pulse" cx="500" cy="281" r="92"/><circle className="ads-hub__pulse ads-hub__pulse--second" cx="500" cy="281" r="92"/>
      <g className="ads-hub__orbit"><circle cx="500" cy="281" r="118"/><circle className="ads-hub__orbit-dot" cx="500" cy="163" r="6"/></g>
      <circle cx="500" cy="281" r="92" fill="url(#ads-hub-gradient)"/>
      <text className="ads-hub__title" x="500" y="274" textAnchor="middle">Ads</text><text className="ads-hub__title" x="500" y="302" textAnchor="middle">Management</text><text className="ads-hub__subtitle" x="500" y="326" textAnchor="middle">All platforms, one place</text>
      {platforms.map(([name,color,icon,metric], i) => { const right = i >= 4; const y = [110, 224, 338, 452][i % 4]; return <g key={name} transform={`translate(${right ? 780 : 40} ${y - 29})`}><rect className="ads-hub__card" width="180" height="58" rx="16"/><rect className="ads-hub__highlight" width="180" height="58" rx="16" style={{ animationDelay: `${i}s` }}/><circle cx="30" cy="29" r="15" fill={color}/><text className="ads-hub__icon" x="30" y="34" textAnchor="middle">{icon}</text><text className="ads-hub__name" x="54" y="26">{name}</text><text className="ads-hub__metric" x="54" y="44">{metric}</text></g>; })}
      <text className="ads-hub__caption" x="500" y="438" textAnchor="middle">Example campaign metrics</text><text className="ads-hub__count" x="500" y="468" textAnchor="middle">₹48,210</text><text className="ads-hub__caption" x="500" y="489" textAnchor="middle">Illustrative managed spend</text>
    </svg>
    <div className="ads-hub__mobile" aria-hidden="true">
      <strong>Ads Management</strong>
      <div className="ads-hub__platforms">
        {platforms.map(([name, color, icon, metric], index) => (
          <div key={name} style={{ '--platform-color': color, animationDelay: `${index * .4}s` }}>
            <i>{icon}</i><b>{name}</b><small>{metric}</small>
          </div>
        ))}
      </div>
      <p>₹48,210 · Illustrative managed spend</p>
    </div>
  </div>;
}
