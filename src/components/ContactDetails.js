const socials = [
    ['LinkedIn', 'in', 'https://www.linkedin.com/company/zentrixinfotech'],
    ['Instagram', '◎', 'https://www.instagram.com/zentrixinfotech/'],
    ['Facebook', 'f', 'https://www.facebook.com/zentrixinfotech.in/'],
];

export default function ContactDetails() {
    return <div className = "w-full lg:col-span-5 flex flex-col gap-4 sm:gap-5 lg:justify-between" >
        <
        div className = "bg-cardBg border border-border rounded-2xl p-5 sm:p-6 flex items-start gap-4 shadow-sm" >
        <
        span className = "w-11 h-11 rounded-xl bg-[#56e6ef]/15 text-navTextHover flex items-center justify-center shrink-0" > < svg viewBox = "0 0 24 24"
    className = "w-5 h-5"
    fill = "none"
    stroke = "currentColor"
    strokeWidth = "2"
    aria - hidden = "true" > < rect x = "3"
    y = "5"
    width = "18"
    height = "14"
    rx = "2" / > < path d = "m3 7 9 6 9-6" / > < /svg></span >
        <
        div className = "min-w-0" > < p className = "text-xs font-bold uppercase tracking-wider text-navTextHover" > Get in touch < /p><h2 className="mt-1 font-bold text-lg text-textHeading">Email Us</h
    2 > < a href = "mailto:info@zentrixinfotech.com"
    className = "font-bodyfont text-sm text-textDescription hover:text-navTextHover break-all" > info @zentrixinfotech.com < /a></div >
        <
        /div> <
        div className = "bg-cardBg border border-border rounded-2xl p-5 sm:p-6 shadow-sm" >
        <
        div className = "flex items-center gap-4" > < span className = "w-11 h-11 rounded-xl bg-[#56e6ef]/15 text-navTextHover flex items-center justify-center shrink-0" > < svg viewBox = "0 0 24 24"
    className = "w-5 h-5"
    fill = "none"
    stroke = "currentColor"
    strokeWidth = "2"
    aria - hidden = "true" > < path d = "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" / > < circle cx = "12"
    cy = "10"
    r = "2.5" / > < /svg></span > < div > < p className = "text-xs font-bold uppercase tracking-wider text-navTextHover" > Our location < /p><h2 className="mt-1 font-bold text-lg text-textHeading">Moradabad Office</h
    2 > < /div></div >
        <
        div className = "mt-5 rounded-xl border border-border bg-background/60 p-4 flex items-center justify-between gap-3" > < p className = "font-bodyfont text-sm leading-relaxed text-textDescription" > 12 / 11, Buddhi Vihar Phase 2, < br / > Moradabad, Uttar Pradesh 244001 < /p><a href="https:/ / www.google.com / maps ? cid = 14349836395017490281 " target="
    _blank " rel="
    noopener noreferrer " aria-label="
    View Zentrix Infotech on Google Maps " className="
    shrink - 0 rounded - lg bg - [#56e6ef]/15 px-3 py-2 text-navTextHover text-sm font-semibold hover:bg-[# 56e6 ef] hover: text - white transition - colors ">Map ↗</a></div> <
        /div> <
        div className = "bg-cardBg border border-border rounded-2xl p-5 sm:p-6 shadow-sm" > < h2 className = "text-xs uppercase tracking-wider font-bold text-textDescription" > Follow & amp;
    Connect < /h2><div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4">{socials.map(([name, icon, href]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="min-w-0 rounded-xl bg-background/
    60 border border - border py - 3 px - 1 flex flex - col items - center gap - 1 text - center hover: border - [#56e6ef] hover:text-navTextHover transition-colors"><span aria-hidden= "true"
        className = "font-bold text-lg leading-none" > { icon } < /span><span className="font-bold text-xs">{name}</span > < span className = "font-bodyfont text-[10px] text-textDescription truncate max-w-full" > @zentrixinfotech < /span></a > )
} < /div></div >
<
div className = "grid grid-cols-1 sm:grid-cols-2 gap-3" > < div className = "p-4 rounded-xl bg-cardBg border border-border" > < p className = "font-bold text-xs text-textHeading" > Every enquiry answered < /p><p className="font-bodyfont text-xs text-textDescription mt-1">Reply within 2 business days</p > < /div><div className="p-4 rounded-xl bg-cardBg border border-border"><p className="font-bold text-xs text-textHeading">NDA &amp; Security</p > < p className = "font-bodyfont text-xs text-textDescription mt-1" > Confidential discussions < /p></div > < /div> <
    /div>;
}