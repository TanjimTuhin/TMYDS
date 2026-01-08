-- TMYDS Database Schema
-- This file contains the SQL schema for the TMYDS application

-- Stars Table
CREATE TABLE IF NOT EXISTS stars (
  star_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  position_x FLOAT NOT NULL,
  position_y FLOAT NOT NULL,
  position_z FLOAT NOT NULL,
  color TEXT NOT NULL DEFAULT '#ffffff',
  pulse_speed FLOAT NOT NULL DEFAULT 1.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT, -- Can be null for truly anonymous messages
  star_id TEXT NOT NULL REFERENCES stars(star_id) ON DELETE CASCADE,
  message_type TEXT NOT NULL CHECK (message_type IN ('star', 'comet', 'silent', 'capsule', 'hole')),
  content TEXT NOT NULL, -- Encrypted content
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_vault BOOLEAN DEFAULT FALSE,
  distance FLOAT NOT NULL, -- Distance in light-years for flavor
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_star_id ON messages(star_id);
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_sent_at ON messages(sent_at);
CREATE INDEX IF NOT EXISTS idx_messages_message_type ON messages(message_type);

-- Row Level Security (RLS) Policies
-- Enable RLS on both tables
ALTER TABLE stars ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policy for stars: Anyone can read, no one can update (except service role)
CREATE POLICY "Anyone can read stars" ON stars
  FOR SELECT USING (true);

CREATE POLICY "No one can update stars" ON stars
  FOR UPDATE USING (false);

CREATE POLICY "No one can delete stars" ON stars
  FOR DELETE USING (false);

CREATE POLICY "Service role can insert stars" ON stars
  FOR INSERT WITH CHECK (false); -- Only service role can insert

-- Policy for messages: Anyone can insert, users can read their own messages
CREATE POLICY "Anyone can insert messages" ON messages
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can read their own messages" ON messages
  FOR SELECT USING (user_id IS NULL OR auth.uid()::text = user_id);

-- Sample data for testing (optional)
-- INSERT INTO stars (star_id, name, position_x, position_y, position_z, color, pulse_speed) VALUES
-- ('star-001', 'Andara-7', 10.5, 3.2, -5.1, '#ffffff', 1.0),
-- ('star-002', 'The Weeping Star', -8.3, 7.6, 12.4, '#60a5fa', 0.8),
-- ('star-003', 'Forgotten Light', 15.2, -4.8, -9.3, '#fbbf24', 1.2);

-- Comments for documentation
COMMENT ON TABLE stars IS 'Stores information about stars in the galaxy';
COMMENT ON TABLE messages IS 'Stores user messages sent to stars';
COMMENT ON COLUMN messages.user_id IS 'Optional user ID for tracking user messages (can be null for anonymity)';
COMMENT ON COLUMN messages.content IS 'Encrypted message content using application-level encryption';
COMMENT ON COLUMN messages.is_vault IS 'Whether this message is a vault message (private)';
COMMENT ON COLUMN messages.distance IS 'Distance to star in light-years (for flavor text)';
