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

-- Optional destination for the city card's Explore link; retain existing routes by default.
ALTER TABLE city_cards ADD COLUMN IF NOT EXISTS explore_slug VARCHAR(500) NOT NULL DEFAULT '';
