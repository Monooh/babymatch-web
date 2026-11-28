-- "Send me name ideas and news": a consent of its own, asked for with an unticked box when the account is made.
-- Without it a person only gets the emails about their own list (a partner joined, new names in common).
ALTER TABLE users ADD COLUMN news_at INTEGER NOT NULL DEFAULT 0;     -- when the person said yes; 0 = has not
ALTER TABLE mail_tokens ADD COLUMN news INTEGER NOT NULL DEFAULT 0;  -- the box was ticked when this code was asked for
