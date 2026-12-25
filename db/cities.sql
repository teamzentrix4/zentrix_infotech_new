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

-- Populate the India-wide directory from the city list used in the design reference.
-- Existing cards and administrator edits are preserved on reruns.
WITH seed(name,slug,region) AS (VALUES
  ('Agra','agra','Uttar Pradesh'),('Aligarh','aligarh','Uttar Pradesh'),('Allahabad','allahabad','Uttar Pradesh'),('Bareilly','bareilly','Uttar Pradesh'),('Firozabad','firozabad','Uttar Pradesh'),('Ghaziabad','ghaziabad','Uttar Pradesh'),('Gorakhpur','gorakhpur','Uttar Pradesh'),('Jhansi','jhansi','Uttar Pradesh'),('Kanpur','kanpur','Uttar Pradesh'),('Loni','loni','Uttar Pradesh'),('Lucknow','lucknow','Uttar Pradesh'),('Meerut','meerut','Uttar Pradesh'),('Moradabad','moradabad','Uttar Pradesh'),('Noida','noida','Uttar Pradesh'),('Saharanpur','saharanpur','Uttar Pradesh'),('Varanasi','varanasi','Uttar Pradesh'),
  ('Ahmedabad','ahmedabad','Gujarat'),('Bhavnagar','bhavnagar','Gujarat'),('Jamnagar','jamnagar','Gujarat'),('Rajkot','rajkot','Gujarat'),('Surat','surat','Gujarat'),('Vadodara','vadodara','Gujarat'),
  ('Ajmer','ajmer','Rajasthan'),('Bikaner','bikaner','Rajasthan'),('Jaipur','jaipur','Rajasthan'),('Jodhpur','jodhpur','Rajasthan'),('Kota','kota','Rajasthan'),('Udaipur','udaipur','Rajasthan'),
  ('Ambattur','ambattur','Tamil Nadu'),('Chennai','chennai','Tamil Nadu'),('Coimbatore','coimbatore','Tamil Nadu'),('Madurai','madurai','Tamil Nadu'),('Salem','salem','Tamil Nadu'),('Tiruchirappalli','tiruchirappalli','Tamil Nadu'),('Tirunelveli','tirunelveli','Tamil Nadu'),
  ('Amravati','amravati','Maharashtra'),('Aurangabad','aurangabad','Maharashtra'),('Bhiwandi','bhiwandi','Maharashtra'),('Jalgaon','jalgaon','Maharashtra'),('Kalyan & Dombivli','kalyan-dombivli','Maharashtra'),('Kolhapur','kolhapur','Maharashtra'),('Malegaon','malegaon','Maharashtra'),('Mira and Bhayander','mira-bhayander','Maharashtra'),('Nagpur','nagpur','Maharashtra'),('Nanded Waghala','nanded-waghala','Maharashtra'),('Nashik','nashik','Maharashtra'),('Navi Mumbai','navi-mumbai','Maharashtra'),('Pimpri & Chinchwad','pimpri-chinchwad','Maharashtra'),('Pune','pune','Maharashtra'),('Sangli Miraj Kupwad','sangli-miraj-kupwad','Maharashtra'),('Solapur','solapur','Maharashtra'),('Thane','thane','Maharashtra'),('Ulhasnagar','ulhasnagar','Maharashtra'),('Vasai Virar','vasai-virar','Maharashtra'),
  ('Amritsar','amritsar','Punjab'),('Jalandhar','jalandhar','Punjab'),('Ludhiana','ludhiana','Punjab'),
  ('Asansol','asansol','West Bengal'),('Durgapur','durgapur','West Bengal'),('Howrah','howrah','West Bengal'),('Kolkata','kolkata','West Bengal'),('Maheshtala','maheshtala','West Bengal'),('Siliguri','siliguri','West Bengal'),
  ('Bangalore','bangalore','Karnataka'),('Belgaum','belgaum','Karnataka'),('Gulbarga','gulbarga','Karnataka'),('Hubli and Dharwad','hubli-and-dharwad','Karnataka'),('Mangalore','mangalore','Karnataka'),
  ('Bhopal','bhopal','Madhya Pradesh'),('Gwalior','gwalior','Madhya Pradesh'),('Indore','indore','Madhya Pradesh'),('Jabalpur','jabalpur','Madhya Pradesh'),('Ujjain','ujjain','Madhya Pradesh'),
  ('Guntur','guntur','Andhra Pradesh'),('Nellore','nellore','Andhra Pradesh'),('Vijayawada','vijayawada','Andhra Pradesh'),('Visakhapatnam','visakhapatnam','Andhra Pradesh'),
  ('Dhanbad','dhanbad','Jharkhand'),('Jamshedpur','jamshedpur','Jharkhand'),('Ranchi','ranchi','Jharkhand'),
  ('Gaya','gaya','Bihar'),('Patna','patna','Bihar'),('Bhilai Nagar','bhilai-nagar','Chhattisgarh'),('Raipur','raipur','Chhattisgarh'),
  ('Faridabad','faridabad','Haryana'),('Gurgaon','gurgaon','Haryana'),('Jammu','jammu','Jammu and Kashmir'),('Srinagar','srinagar','Jammu and Kashmir'),
  ('Kochi','kochi','Kerala'),('Thiruvananthapuram','thiruvananthapuram','Kerala'),('Bhubaneswar','bhubaneswar','Odisha'),('Cuttack','cuttack','Odisha'),
  ('Hyderabad','hyderabad','Telangana'),('Warangal','warangal','Telangana'),('Guwahati','guwahati','Assam'),('Chandigarh','chandigarh','Chandigarh'),('Dehradun','dehradun','Uttarakhand'),('Delhi','delhi','Delhi')
)
INSERT INTO city_cards(name,slug,description,image_url,visible,explore_slug)
SELECT name,slug,'Digital marketing, SEO, software and website solutions for businesses in '||name||'.','/images/cities/noida.webp',true,'' FROM seed
ON CONFLICT(slug) DO NOTHING;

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
