import 'server-only';
import { pool } from './db';

export async function listCities({ includeHidden = false } = {}) {
  const { rows } = await pool.query(`
    SELECT id, name, slug, description, image_url, visible, explore_slug, updated_at
    FROM city_cards WHERE visible OR $1 ORDER BY id
  `, [includeHidden]);
  return rows;
}

export async function findCity(slug) {
  const { rows } = await pool.query('SELECT * FROM city_cards WHERE visible AND slug=$1', [slug]);
  return rows[0];
}

export async function citySitemapLinks(seoPages) {
  const existing = new Set(seoPages.map(page => page.slug));
  const cards = await listCities();
  const links = cards.map(city => ({
    url: '/cities/' + city.slug, title: city.name, type: 'City', lastModified: city.updated_at
  }));
  links.push({ url: '/cities', title: 'Cities We Serve', type: 'City directory' });
  return links.filter(page => !existing.has(page.url.slice(1)));
}
