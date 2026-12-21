import 'dotenv/config';
import pg from 'pg';
import { uploadImageToCloudinary } from '../src/lib/cloudinaryUpload.js';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  const { rows: images } = await client.query('SELECT id, data FROM blog_images ORDER BY created_at, id');
  if (!images.length) {
    console.log('Cloudinary migration complete: no legacy database images found.');
    process.exit(0);
  }
  const mappings = [];
  for (const image of images) {
    const uploaded = await uploadImageToCloudinary(image.data, {
      folder: 'zentrix/legacy-db-images',
      filename: `${image.id}.webp`,
      publicId: image.id,
    });
    mappings.push({ oldUrl: `/api/blog/images/${image.id}`, newUrl: uploaded.url });
    console.log(`Uploaded ${mappings.length}/${images.length}`);
  }
  await client.query('BEGIN');
  for (const { oldUrl, newUrl } of mappings) {
    await client.query(`
      UPDATE blog_posts SET
        featured_image = CASE WHEN featured_image IS NULL THEN NULL ELSE replace(featured_image, $1, $2) END,
        body_content = replace(body_content, $1, $2),
        legacy_body = CASE WHEN legacy_body IS NULL THEN NULL ELSE replace(legacy_body, $1, $2) END,
        legacy_data = CASE WHEN legacy_data IS NULL THEN NULL ELSE replace(legacy_data::text, $1, $2)::jsonb END
      WHERE featured_image LIKE '%' || $1 || '%' OR body_content LIKE '%' || $1 || '%' OR legacy_body LIKE '%' || $1 || '%' OR legacy_data::text LIKE '%' || $1 || '%'
    `, [oldUrl, newUrl]);
    await client.query(`UPDATE seo_pages SET data = replace(data::text, $1, $2)::jsonb WHERE data::text LIKE '%' || $1 || '%'`, [oldUrl, newUrl]);
  }
  const oldUrls = mappings.map(item => item.oldUrl);
  const references = await client.query(`
    SELECT
      (SELECT count(*)::int FROM blog_posts WHERE featured_image = ANY($1::text[]) OR EXISTS (SELECT 1 FROM unnest($1::text[]) old_url WHERE body_content LIKE '%' || old_url || '%' OR legacy_body LIKE '%' || old_url || '%' OR legacy_data::text LIKE '%' || old_url || '%')) +
      (SELECT count(*)::int FROM seo_pages WHERE EXISTS (SELECT 1 FROM unnest($1::text[]) old_url WHERE data::text LIKE '%' || old_url || '%')) AS count
  `, [oldUrls]);
  if (references.rows[0].count !== 0) throw new Error('Legacy image URL verification failed.');
  await client.query('COMMIT');
  console.log(`Cloudinary migration complete: ${mappings.length} images uploaded and database references updated.`);
  console.log('Legacy blog_images rows were retained as a recovery fallback.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error('Cloudinary migration failed:', error.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
