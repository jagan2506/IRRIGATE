/*
  # Smart Gardening IoT System Schema

  ## Overview
  Creates the database structure for an IoT-based automatic plant watering system
  that tracks sensor readings, pump activity, and scheduling.

  ## New Tables

  ### 1. `sensor_readings`
  Stores real-time data from ESP32 sensors
  - `id` (uuid, primary key) - Unique identifier
  - `soil_moisture` (numeric) - Soil moisture percentage (0-100)
  - `temperature` (numeric) - Temperature in Celsius
  - `humidity` (numeric) - Humidity percentage
  - `created_at` (timestamptz) - Timestamp of reading
  
  ### 2. `pump_status`
  Tracks current pump state and control mode
  - `id` (uuid, primary key) - Unique identifier
  - `is_on` (boolean) - Pump on/off state
  - `mode` (text) - Control mode: 'automatic' or 'manual'
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. `pump_history`
  Records all pump activation/deactivation events
  - `id` (uuid, primary key) - Unique identifier
  - `action` (text) - Action taken: 'ON' or 'OFF'
  - `trigger` (text) - What triggered it: 'manual', 'automatic', or 'scheduled'
  - `soil_moisture` (numeric) - Soil moisture at time of action
  - `created_at` (timestamptz) - When action occurred

  ### 4. `pump_schedules`
  Stores user-defined watering schedules
  - `id` (uuid, primary key) - Unique identifier
  - `day_of_week` (integer) - Day (0=Sunday, 6=Saturday)
  - `time` (time) - Time of day for activation
  - `duration_minutes` (integer) - How long to run pump
  - `is_active` (boolean) - Whether schedule is enabled
  - `created_at` (timestamptz) - When schedule was created

  ## Security
  - RLS enabled on all tables
  - Public read/write access for IoT device integration
  - In production, should be restricted to authenticated devices with API keys

  ## Notes
  - Tables are designed for Firebase-style real-time updates
  - Single row in pump_status maintains current state
  - History records are append-only for audit trail
*/

-- Create sensor_readings table
CREATE TABLE IF NOT EXISTS sensor_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  soil_moisture numeric NOT NULL CHECK (soil_moisture >= 0 AND soil_moisture <= 100),
  temperature numeric NOT NULL,
  humidity numeric NOT NULL CHECK (humidity >= 0 AND humidity <= 100),
  created_at timestamptz DEFAULT now()
);

-- Create pump_status table
CREATE TABLE IF NOT EXISTS pump_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  is_on boolean DEFAULT false NOT NULL,
  mode text DEFAULT 'automatic' NOT NULL CHECK (mode IN ('automatic', 'manual')),
  updated_at timestamptz DEFAULT now()
);

-- Create pump_history table
CREATE TABLE IF NOT EXISTS pump_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL CHECK (action IN ('ON', 'OFF')),
  trigger text NOT NULL CHECK (trigger IN ('manual', 'automatic', 'scheduled')),
  soil_moisture numeric,
  created_at timestamptz DEFAULT now()
);

-- Create pump_schedules table
CREATE TABLE IF NOT EXISTS pump_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  time time NOT NULL,
  duration_minutes integer DEFAULT 5 NOT NULL CHECK (duration_minutes > 0),
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE pump_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE pump_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE pump_schedules ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (suitable for IoT devices)
-- Note: In production, restrict to authenticated service accounts

CREATE POLICY "Allow public read sensor_readings"
  ON sensor_readings FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert sensor_readings"
  ON sensor_readings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public read pump_status"
  ON pump_status FOR SELECT
  USING (true);

CREATE POLICY "Allow public update pump_status"
  ON pump_status FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public insert pump_status"
  ON pump_status FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public read pump_history"
  ON pump_history FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert pump_history"
  ON pump_history FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public read pump_schedules"
  ON pump_schedules FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert pump_schedules"
  ON pump_schedules FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update pump_schedules"
  ON pump_schedules FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete pump_schedules"
  ON pump_schedules FOR DELETE
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS sensor_readings_created_at_idx ON sensor_readings(created_at DESC);
CREATE INDEX IF NOT EXISTS pump_history_created_at_idx ON pump_history(created_at DESC);
CREATE INDEX IF NOT EXISTS pump_schedules_active_idx ON pump_schedules(is_active, day_of_week, time);

-- Insert initial pump status row
INSERT INTO pump_status (is_on, mode)
VALUES (false, 'automatic')
ON CONFLICT (id) DO NOTHING;