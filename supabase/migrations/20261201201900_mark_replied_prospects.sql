-- Keep the CRM stage consistent for prospects with a recorded inbound reply.
-- Preserve any later stage such as Interested, Meeting Booked, Won, or Lost.
UPDATE public.prospects AS prospect
SET status = 'Replied'
WHERE prospect.status IN (
  'New',
  'Researching',
  'Ready for Outreach',
  'Drafted',
  'Contacted',
  'Follow-up Due'
)
AND EXISTS (
  SELECT 1
  FROM public.email_messages AS message
  WHERE message.user_id = prospect.user_id
    AND message.prospect_id = prospect.id
    AND message.direction = 'inbound'
);
