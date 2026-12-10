-- Rows written per clock hour (UTC), counted by the Worker itself: budget.js. The free plan's daily limit is on rows
-- written, and reaching it stops every save until midnight UTC, so the Worker gives up what it can before that.
CREATE TABLE usage (
  hour TEXT PRIMARY KEY,                  -- 'YYYY-MM-DDTHH'
  rows INTEGER NOT NULL DEFAULT 0,
  accounts INTEGER NOT NULL DEFAULT 0     -- new people that hour
) WITHOUT ROWID;

-- The scheduled job read every person and every device secret every 20 minutes to find the few it wanted: the people
-- who asked for a reminder, and the secrets made since the last backup. Both now go straight to them. Neither index
-- adds a write to a save: the first only holds people with a reminder pending, the second only changes when a new
-- device is added.
CREATE INDEX users_remind ON users(remind_at) WHERE remind_at > 0;
CREATE INDEX sessions_created ON sessions(created_at, hash);
