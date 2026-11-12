# Registration and Profile Completion

## User experience
- Keep the current sign-in and sign-up design, including the name, email, and password fields.
- After signup with an active session, open a separate User Details form. If email confirmation is required, explain that the user must confirm and sign in; incomplete profiles will then be routed to the form.
- Apply the same completion check to email login, Google sign-in, and refreshes. Completed profiles go to the dashboard; incomplete profiles cannot enter it.
- Save required details and the optional medical conditions to the existing profile row, then open the dashboard.

## Technical approach
- Reuse `public.profiles` and its unique `user_id` constraint, owner-only access, signup trigger, and existing profile validation. Do not create another table.
- Add a shared completeness check and enforce it in the authenticated route gate; add a protected completion page using the signed-in browser client and an upsert keyed by `user_id`.
- Update signup navigation and preserve full name metadata; keep Google provider and existing auth configuration unchanged.
- Add tests for profile completeness and verify registration, profile save, refresh, and existing-account routing where preview auth permits.

## Not changing
- Heart-rate thresholds, monitoring, emergency alerts, contacts, history, location, or the existing Notifications and Privacy screens.