-- Attendee email is not an identity credential. Allow one browser registration
-- per webinar to have its own attendee ID so an unverified email cannot take
-- over another registrant's Stream identity.
DROP INDEX IF EXISTS "Attendee_email_key";
CREATE INDEX IF NOT EXISTS "Attendee_email_idx" ON "Attendee"("email");
