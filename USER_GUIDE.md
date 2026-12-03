# Lost & Found User Guide

## Student access

1. Select **Student sign in / sign up**.
2. Continue with the university Google account.
3. If its verified email domain exactly matches a configured campus, the
   account is automatically approved. No administrator approval is needed.
4. If the domain is not configured, ask the campus administrator to complete
   setup first.

Email verification and Google sign-in are required. The account name is
automatically generated from the email prefix. The name and Google profile
photo cannot be changed in this application. If Google does not provide a
photo, an initial is displayed.

## Campus administrator setup

1. Select **Campus admin** and continue with the university Google account.
2. Submit the setup-link request. The university email domain must match the
   verified Google email exactly.
3. The platform owner receives an email and forwards its link to the
   requesting campus administrator.
4. The same Google account that requested the link opens it and enters the
   university/workplace name, campus name, map coordinates, and optional
   buildings/areas.
5. After setup, the account receives the campus administrator role. Other
   verified Google accounts at the exact same domain are auto-approved as
   members when they sign in.

The setup link expires after 48 hours, is bound to the requesting account, and
can only be used once.

## Publish a report

1. Sign in to the correct campus.
2. Choose Lost or Found.
3. Enter an item title and details.
4. Optionally enable **Attach my current location**.
5. Select **Publish**.

Location is collected only after permission is granted. HTTPS is required on
deployed smartphones and some desktop browsers.

## Delete

The **Delete report** button appears only for reports created by the signed-in
user. Server authorization and database RLS enforce ownership.

## HTML-like text

Text such as `<script>alert('test')</script>` is displayed as text and not
executed.
