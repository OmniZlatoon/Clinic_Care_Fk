CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel VARCHAR(16) NOT NULL CHECK (channel IN ('SMS', 'EMAIL', 'PUSH', 'IN_APP')),
  recipient_id TEXT,
  message TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 16000),
  correlation_id VARCHAR(128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX notifications_created_at_idx
  ON notifications (created_at DESC, id DESC);
