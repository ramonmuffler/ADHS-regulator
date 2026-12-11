CREATE TABLE IF NOT EXISTS reminders (
  installation TEXT NOT NULL,
  id TEXT NOT NULL,
  due INTEGER NOT NULL,
  subscription TEXT NOT NULL,
  message TEXT NOT NULL,
  PRIMARY KEY (installation,id)
);
CREATE INDEX IF NOT EXISTS reminders_due ON reminders(due);
