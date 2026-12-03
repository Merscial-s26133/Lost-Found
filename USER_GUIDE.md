# Lost & Found User Guide

## Browse messages

Approved users may sign in to browse shared Lost & Found reports.

## Sign in

Use an approved Supabase account. The application will reject signed-in users
whose profile is not marked approved.

## Publish a report

1. Sign in.
2. Choose Lost or Found.
3. Enter an item title and details.
3. Optionally enable "Attach my current location".
5. Select Publish.

Location is collected only after permission is granted. HTTPS is required on
deployed smartphones and some desktop browsers.

## Delete

The Delete button appears only for messages created by the signed-in user.
Deletion is also enforced by the server and database RLS.

## HTML-like text

Text such as `<script>alert('test')</script>` is displayed as text and not
executed.
