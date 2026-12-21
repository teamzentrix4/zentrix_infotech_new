CREATE TABLE IF NOT EXISTS site_content (
  section TEXT NOT NULL,
  field TEXT NOT NULL,
  value JSONB NOT NULL,
  PRIMARY KEY (section, field)
);
