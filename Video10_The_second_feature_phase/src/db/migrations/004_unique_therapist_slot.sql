-- A therapist cannot have two scheduled appointments at the same time.
CREATE UNIQUE INDEX uq_therapist_scheduled_slot
  ON appointments (therapist_id, scheduled_at)
  WHERE status = 'scheduled';
