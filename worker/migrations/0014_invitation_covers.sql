ALTER TABLE events ADD COLUMN cover_id TEXT NOT NULL DEFAULT 'auto'
  CHECK (cover_id IN ('auto','together','dining','make','loud','city','away','none'));
