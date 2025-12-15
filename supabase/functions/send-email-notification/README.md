# Send Email Notification Edge Function

This edge function sends email notifications to users when their incident status changes or when admins add comments.

## Setup

1. Install Resend API key or use another email service
2. Set the `RESEND_API_KEY` environment variable in your Supabase project settings
3. Deploy the function using Supabase CLI: `supabase functions deploy send-email-notification`

## Usage

The function is automatically called when:
- An incident status is updated (via database trigger)
- An admin adds a comment to an incident

You can also call it manually via:

```typescript
await supabase.functions.invoke('send-email-notification', {
  body: {
    email: 'user@example.com',
    incidentId: 123,
    status: 'investigating',
    comment: 'Your case has been assigned to an investigator.',
  },
});
```

## Environment Variables

- `RESEND_API_KEY`: Your Resend API key for sending emails
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key

