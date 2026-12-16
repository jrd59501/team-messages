-- Club name (one row only)
CREATE TABLE club_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name TEXT NOT NULL
);
INSERT INTO club_settings (name) VALUES ('Team Messages');

-- Coaches can pin messages to the top
ALTER TABLE messages ADD COLUMN pinned BOOLEAN NOT NULL DEFAULT false;
