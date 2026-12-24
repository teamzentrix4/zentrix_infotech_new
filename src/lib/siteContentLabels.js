export const label = s => ({title:'Name / title',metaTitle:'Meta title',metaDescription:'Meta description',metaKeywords:'Meta keywords'}[s] || s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' '));
export const groupName = s => {
  if(s.startsWith('lib/servicesData/')) return 'Service · '+label(s.slice('lib/servicesData/'.length));
  if(s.startsWith('components/blog/')) return 'Blog · '+label(s.slice('components/blog/'.length));
  if(s.startsWith('components/projects/')) return 'Project · '+label(s.slice('components/projects/'.length));
  if(s.startsWith('components/services/')) return 'Service · '+label(s.slice('components/services/'.length));
  const names = {
    'lib/servicesData':'Services',
    'lib/projectsData':'Projects',
    'components/ProductsSection':'Home · Products',
    'app/products/page':'Products',
    'app/projects/page':'Projects page',
    'app/services/page':'Services page',
    'app/about/page':'About page',
    'Site metadata':'Site settings',
  };
  if(names[s]) return names[s];
  return label(s.replace(/^app\//,'').replace(/^components\//,'').replace(/\/page$/,'').replaceAll('/',' · '));
};
export const categoryFor = s => s.startsWith('lib/servicesData/') || s==='app/services/page' || s==='components/ServicesSection' || s==='components/NavServicesDropdown' || s==='components/services/ServiceDetailTemplate' || s.startsWith('components/services/') ? 'Services'
  : s==='lib/projectsData' || s==='app/projects/page' || s==='components/PortfolioSection' || s==='components/TopProjectsSlider' || s==='components/projects/ProjectDetailTemplate' ? 'Projects'
  : s==='app/products/page' || s==='components/ProductsSection' ? 'Products'
  : s==='Site metadata' ? 'Site settings'
  : s.startsWith('Banners/') ? 'Service banners'
  : s.startsWith('app/') ? 'Pages'
  : 'Home and shared sections';
