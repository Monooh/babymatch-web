-- "Tell me tomorrow": asked for at the day's limit. One email when the likes are back, and the time is cleared.
ALTER TABLE users ADD COLUMN remind_at INTEGER NOT NULL DEFAULT 0;   -- when to write; 0 = nothing asked for
