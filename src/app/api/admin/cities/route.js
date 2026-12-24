import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { currentAdminUser, hasPermission, recordAdminActivity, sameOrigin } from '@/lib/adminAuth';
import { citiesList } from '@/lib/listModules';
import { pool } from '@/lib/db';
import { normalizeCityExploreSlug } from '@/lib/cityLinks';

export const dynamic = 'force-dynamic';
const fail = (error, status = 400) => NextResponse.json({ error }, { status });
const clean = value => typeof value === 'string' ? value.trim() : '';

function validImage(url) {
  if (/^\/images\/cities\/[a-z0-9-]+\.webp$/.test(url) || /^\/api\/blog\/images\/[a-f0-9-]{36}$/.test(url)) return true;
  try {
    const image = new URL(url);
    const cloud = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    return image.origin === 'https://res.cloudinary.com' && image.pathname.startsWith('/' + cloud + '/image/upload/');
  } catch { return false; }
}

async function handle(request) {
  const user = await currentAdminUser();
  if (!user) return fail('Please sign in.', 401);
  if (!hasPermission(user, 'cities')) return fail('Permission denied.', 403);
  try {
    if (request.method === 'GET') {
      const {items,pagination}=await citiesList(new URL(request.url).searchParams,true);
      return NextResponse.json({cities:items,pagination}, {headers:{'Cache-Control':'no-store'}});
    }
    if (!sameOrigin(request)) return fail('Invalid request.', 403);
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return fail('Invalid request.');
    const { id, visible } = body;
    const create = request.method === 'POST';
    const remove = request.method === 'DELETE';
    if (!create && (!Number.isSafeInteger(id) || id < 1)) return fail('Invalid city ID.');
    let result;
    if (remove) {
      result = await pool.query('DELETE FROM city_cards WHERE id=$1 RETURNING *', [id]);
    } else {
      const name = clean(body.name), slug = clean(body.slug), description = clean(body.description), image = clean(body.image_url);
      if (!name || name.length > 100) return fail('Enter a city name of up to 100 characters.');
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 120) return fail('Use lowercase letters, numbers and hyphens for the slug.');
      if (!description || description.length > 300) return fail('Enter a description of up to 300 characters.');
      if (!validImage(image) || image.length > 2048) return fail('Upload a city image.');
      if (typeof visible !== 'boolean') return fail('Choose whether to show this card.');
      let exploreSlug = null;
      try {
        if (body.explore_slug !== undefined) exploreSlug = normalizeCityExploreSlug(body.explore_slug);
      } catch (error) { return fail(error.message); }
      const values = [name, slug, description, image, visible, exploreSlug];
      result = create
        ? await pool.query("INSERT INTO city_cards(name,slug,description,image_url,visible,explore_slug) VALUES($1,$2,$3,$4,$5,COALESCE($6,'')) RETURNING *", values)
        : await pool.query('UPDATE city_cards SET name=$1,slug=$2,description=$3,image_url=$4,visible=$5,explore_slug=COALESCE($6,explore_slug),updated_at=now() WHERE id=$7 RETURNING *', [...values, id]);
    }
    const city = result.rows[0];
    if (!city) return fail('City no longer exists.', 404);
    revalidatePath('/cities', 'layout');
    revalidatePath('/sitemap.xml');
    await recordAdminActivity(user, remove ? 'city_deleted' : create ? 'city_created' : 'city_updated', 'city', String(city.id), { slug: city.slug });
    return NextResponse.json({ city }, { status: create ? 201 : 200 });
  } catch (error) {
    if (error.status === 400) return fail(error.message);
    if (error.code === '23505') return fail('This slug is already in use. Choose another one.', 409);
    console.error('City directory error', error.code || error.message);
    return fail('Unable to access cities. Check the database setup.', 503);
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
