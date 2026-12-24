-- Seed the directory once. Rerunning setup must not restore removed cards.
DO $$
BEGIN
  IF to_regclass('city_cards') IS NULL THEN
    CREATE TABLE city_cards (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL CHECK (btrim(name) <> ''),
      slug VARCHAR(120) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
      description VARCHAR(300) NOT NULL CHECK (btrim(description) <> ''),
      image_url TEXT NOT NULL,
      visible BOOLEAN NOT NULL DEFAULT true,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    INSERT INTO city_cards (name, slug, description, image_url) VALUES
      ('Moradabad', 'moradabad', 'Websites and digital marketing for local businesses and brass exporters.', '/images/cities/moradabad.webp'),
      ('Delhi', 'delhi', 'Reach more customers in Delhi with local SEO and online advertising.', '/images/cities/delhi.webp'),
      ('Noida', 'noida', 'Custom software, websites and mobile apps for growing teams in Noida.', '/images/cities/noida.webp');
  END IF;
END $$;

-- Bareilly already has a legacy city page and a bundled city image; expose it as a CMS city too.
INSERT INTO city_cards(name,slug,description,image_url,explore_slug)
VALUES('Bareilly','bareilly','Digital marketing, software and website solutions for businesses in Bareilly.','/images/cities/bareilly.webp','bareilly')
ON CONFLICT(slug) DO NOTHING;

-- Optional destination for the city card's Explore link; retain existing routes by default.
ALTER TABLE city_cards ADD COLUMN IF NOT EXISTS explore_slug VARCHAR(500) NOT NULL DEFAULT '';

-- City hub content is independent from SEO landing pages and city directory cards.
CREATE TABLE IF NOT EXISTS city_hub_pages (
  id SERIAL PRIMARY KEY,
  city_slug VARCHAR(120) NOT NULL UNIQUE REFERENCES city_cards(slug) ON UPDATE CASCADE ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  data JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES admin_users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS city_hub_pages_published_idx ON city_hub_pages(city_slug) WHERE status='published';
