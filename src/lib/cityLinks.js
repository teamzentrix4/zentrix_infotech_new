export function normalizeCityExploreSlug(value) {
  if (typeof value !== 'string') throw new Error('Enter a page slug or an internal page path.');
  const slug = value.trim().replace(/^\/(?!\/)/, '').replace(/\/$/, '');
  if (!slug) return '';
  if (slug.length > 500 || !/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(slug)) {
    throw new Error('Use a page slug such as web-development-in-moradabad or /services/web-development.');
  }
  return slug;
}

export function cityExploreHref(city) {
  if (city.hub_published) return '/cities/' + city.slug;
  return city.explore_slug ? '/' + city.explore_slug : '/cities/' + city.slug;
}
