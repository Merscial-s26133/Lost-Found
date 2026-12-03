# User Guide

## Browse messages

Anyone may open the application and read visible shared messages.

## Sign in

Use an approved Supabase account. The application will reject signed-in users
whose profile is not marked approved.

## Publish

1. Sign in.
2. Enter a title and message.
3. Optionally enable "Attach my current location".
4. Select Publish.

Location is collected only after permission is granted. HTTPS is required on
deployed smartphones and some desktop browsers.

## Delete

The Delete button appears only for messages created by the signed-in user.
Deletion is also enforced by the server and database RLS.

## HTML-like text

Text such as `<script>alert('test')</script>` is displayed as text and not
executed.
