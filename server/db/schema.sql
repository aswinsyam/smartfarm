-- SmartFarm PERN Stack — PostgreSQL Database Schema
-- Run this against your PostgreSQL database:
--   psql -U postgres -d smartfarm -f server/db/schema.sql

CREATE TABLE IF NOT EXISTS garden_state (
  id VARCHAR(64) PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS garden_notifications (
  id VARCHAR(100) PRIMARY KEY,
  type VARCHAR(20) NOT NULL CHECK (type IN ('info', 'success', 'warning', 'danger')),
  category VARCHAR(20) NOT NULL CHECK (category IN ('soil', 'hydro', 'system')),
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sensor_readings_history (
  id BIGSERIAL PRIMARY KEY,
  system_type VARCHAR(20) NOT NULL CHECK (system_type IN ('soil', 'hydro')),
  sensor_id VARCHAR(64) NOT NULL,
  metric_name VARCHAR(40) NOT NULL,
  metric_value NUMERIC(8, 2) NOT NULL,
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consultations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone_whatsapp VARCHAR(40) NOT NULL,
  location VARCHAR(160) NOT NULL,
  selected_system VARCHAR(40) NOT NULL CHECK (
    selected_system IN ('soil', 'hydro', 'complete')
  ),
  available_space VARCHAR(30) NOT NULL CHECK (
    available_space IN ('Balcony', 'Terrace', 'Backyard')
  ),
  message TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_readings_sensor_time
  ON sensor_readings_history (sensor_id, recorded_at DESC);

CREATE INDEX IF NOT EXISTS idx_consultations_created
  ON consultations (created_at DESC);
