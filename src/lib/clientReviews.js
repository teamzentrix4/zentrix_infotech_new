const CLIENT_REVIEWS = [
  { id: 'vasterior', name: 'Mrs. Charu Shukla', company: 'Vasterior Pvt. Ltd.', text: 'The modern, professional website beautifully presents our interior design work.' },
  { id: 'alluring-glimpses', name: 'Mrs. Garima Vishnoi', company: 'Alluring Glimpses', text: 'The website matches our brand style and makes navigation easy for clients.' },
  { id: 'ps-decor', name: 'Mr. Rounak Shukla', company: 'PS Decor', text: 'The website presents our wedding projects attractively and has helped increase client inquiries.' },
  { id: 'morning-bites', name: 'Mr. Manoj Sikka', company: 'Morning Bites', text: 'Our bakery website is welcoming and user-friendly, allowing customers to place orders easily.' },
  { id: 'herbsfox', name: 'Mr. Akash Mittal', company: 'Herbsfox', text: 'The website is neatly structured and fits our natural products brand perfectly.' },
  { id: 'kairvi-fort-resort', name: 'Mr. Rishabh Singhal', company: 'Kairvi Fort Resort', text: 'The website is attractive and functional. Digital marketing campaigns also improved bookings during busy seasons.' },
  { id: 'jigyasa-hospital', name: 'Dr. C.P. Singh', company: 'Jigyasa Hospital', text: 'The professional website simplifies appointment booking. Marketing through Google and social media has increased patient inquiries.' },
  { id: 'southern-palate', name: 'Mrs. Mohini Jain', company: 'Southern Palate', text: 'The spice e-commerce website is visually appealing and makes browsing and ordering convenient.' },
  { id: 'kdedu', name: 'Mr. Rakesh Kumar Mishra', company: 'Kdedu.in', text: 'The college website provides useful information and simplifies access to resources for students and faculty.' },
  { id: 'intirio-world', name: 'Mr. Vinay Tiwari', company: 'Intirio World', text: 'The stylish, accessible website represents our brand well, while digital marketing consistently attracts qualified leads.' },
  { id: 'jai-balaji', name: 'Mr. Sumit Gupta', company: 'Jai Balaji Bath and Tiles', text: 'Digital campaigns helped us connect with new builders and dealers, improve local visibility and generate regular inquiries.' },
  { id: 'park-square', name: 'Mr. Manish Sharma', company: 'Park Square', text: 'Digital marketing attracted property buyers, generated quality leads and increased site visits.' },
  { id: 'ahlawat-pharmacy', name: 'Mr. Anuj Kumar', company: 'Ahlawat Pharmacy', text: 'Search and social media advertisements improved our previously limited online presence, increasing orders and customer visits.' },
  { id: 'hawk-eye', name: 'Mr. Sanjeev Vishnoi', company: 'Hawk Eye Shooting Institute', text: 'Targeted advertising supported a successful opening and continues to generate student inquiries through Instagram and Google.' },
  { id: 'buyzaar-mart', name: 'Mr. Arush Gogia', company: 'The Buyzaar Mart', text: 'Marketing campaigns supported our retail franchise launch, attracted franchise inquiries and improved brand recognition across Delhi NCR.' },
  { id: 'select-hospital', name: 'Mr. Zeeshan Khan', company: 'Select Hospital, Moradabad', text: 'The branding and communication effectively present our round-the-clock emergency services, medical facilities and specialist doctors.' },
  { id: 'oracle-eye-hospital', name: 'Dr. Girjesh Kain', company: 'Oracle Eye Hospital', text: 'Digital branding highlights our specialist eye care services, including cataract, LASIK, retina, glaucoma and pediatric treatments, helping patients discover the hospital and book appointments.' },
  { id: 'select-handicrafts', name: 'Mr. Mohd Nisar', company: 'Select Handicrafts', text: 'Marketing promoted our brass handicrafts, metal finishing and Moradabad craftsmanship to international buyers.' },
];

const SERVICE_REVIEW_IDS = {
  'web-development': ['vasterior', 'alluring-glimpses', 'ps-decor', 'morning-bites', 'herbsfox', 'southern-palate', 'kdedu', 'intirio-world'],
  'digital-marketing': ['kairvi-fort-resort', 'jigyasa-hospital', 'jai-balaji', 'park-square', 'ahlawat-pharmacy', 'hawk-eye', 'buyzaar-mart', 'oracle-eye-hospital', 'select-handicrafts'],
  'digital-marketing/seo': ['jigyasa-hospital', 'ahlawat-pharmacy', 'oracle-eye-hospital', 'select-handicrafts'],
  'digital-marketing/ads-management': ['kairvi-fort-resort', 'hawk-eye', 'buyzaar-mart', 'park-square', 'ahlawat-pharmacy'],
  'digital-marketing/social-media-optimization': ['intirio-world', 'jigyasa-hospital', 'hawk-eye', 'select-handicrafts'],
  branding: ['select-hospital', 'oracle-eye-hospital', 'vasterior', 'herbsfox'],
};

export function getClientReviewsForService(serviceSlug) {
  const ids = SERVICE_REVIEW_IDS[serviceSlug] || [];
  return ids.map((id) => CLIENT_REVIEWS.find((review) => review.id === id)).filter(Boolean);
}

export default CLIENT_REVIEWS;
