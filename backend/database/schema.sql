DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS careers;
DROP TABLE IF EXISTS streams;
DROP TABLE IF EXISTS meta;

CREATE TABLE meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE streams (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL
);

CREATE TABLE subjects (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  stream_id TEXT NOT NULL REFERENCES streams(id)
);

CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  position INTEGER NOT NULL,
  prompt TEXT NOT NULL,
  max_select INTEGER NOT NULL,
  scored BOOLEAN NOT NULL DEFAULT TRUE,
  options_json JSONB NOT NULL
);

CREATE TABLE careers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  domain TEXT NOT NULL,
  interest_weights_json JSONB NOT NULL,
  skills_json JSONB NOT NULL,
  education_routes_json JSONB NOT NULL,
  eligibility_note TEXT NOT NULL,
  starter_project TEXT NOT NULL,
  roadmap_json JSONB NOT NULL,
  sources_json JSONB NOT NULL,
  reviewed_on TEXT NOT NULL
);