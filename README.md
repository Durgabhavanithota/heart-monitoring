# Heart Monitoring

Heart Monitoring Application

Build a modern, responsive Heart Monitoring Application as a mobile-style web application for monitoring heart-rate readings and providing emergency assistance when abnormal readings are detected.

1. User Authentication

Create a secure authentication system with:

Sign up using email and password

Login using email and password

Google login

Forgot password / password reset

Logout

Each user's data must be completely separated from other users.

A newly registered user must not see another user's emergency contacts or heart-rate history.

2. Home Dashboard

Create a clean healthcare-themed dashboard.

The dashboard should contain:

Heart/health logo

Welcome message

Current monitoring status

Heart Rate Analysis section

BPM input field

Analyze button

Emergency button

Emergency Contacts shortcut

Heart Rate History shortcut

Profile shortcut

Use a professional healthcare UI with a clean white/light theme and teal/green accents.

The application should be responsive and work well on desktop and mobile screens.

3. Heart Rate Analysis

Allow the user to manually enter their heart rate in BPM.

Use these exact rules:

60–100 BPM

Status:
Normal Heart Rate

Message:
You are safe

Do not trigger an emergency alert.

101–120 BPM

Status:
High Heart Rate

Message:
Please take rest and stay calm

Trigger an emergency alert to the user's saved emergency contacts.

Above 120 BPM

Status:
Dangerous Heart Rate

Message:
Medical emergency detected

Trigger an emergency alert to the user's saved emergency contacts.

Also handle very low readings appropriately and clearly indicate that they are outside the normal range.

Every analyzed reading should be saved to the user's heart-rate history.

4. Heart Rate History

Create a dedicated Heart Rate History page.

For every reading, store:

BPM

Status

Date

Time

Recorded timestamp

Emergency trigger status

Location

User ID

Display the readings in a clear history list/table.

Each user must only be able to access their own history.

Provide a View Location option for readings that contain location information.

When clicked, open the corresponding location using a Google Maps link.

5. Emergency Contacts

Create an Emergency Contacts page.

Allow users to add, edit, and delete emergency contacts.

Each contact should contain:

Full Name

Phone Number

Email Address

Contacts must belong to the logged-in user.

Do not display contacts belonging to other users.

Allow the user to have multiple emergency contacts.

6. Emergency Alert System

Create an automatic emergency-alert system.

When the user:

analyzes a heart rate between 101–120 BPM,

analyzes a heart rate above 120 BPM, or

presses the Emergency button,

the application should send an emergency notification to the user's saved emergency contacts.

The alert should contain:

User's emergency message

Heart-rate reading

Heart-rate status

Date and time

Current location

Google Maps location link

The system should send:

SMS

Send an SMS to the saved emergency contact phone numbers.

Email

Send an email to the saved emergency contact email addresses.

Do not open the user's manual email application. Alerts must be sent automatically through the backend.

Use a secure backend/server-side function for sending alerts.

Keep API keys and provider credentials in secure environment variables/secrets. Never expose API keys in frontend code.

7. Emergency Button

Create a clearly visible red Emergency button.

When the user presses it:

Get the user's current location.

Create a Google Maps location link.

Save the emergency event.

Send an SMS to saved emergency contacts.

Send an email to saved emergency contacts.

Show a clear confirmation/error message to the user.

If location permission is denied, the application should still attempt to send the emergency alert and clearly indicate that the location could not be obtained.

8. Location

Use browser/device geolocation to obtain the user's current latitude and longitude.

Convert the coordinates into a Google Maps URL.

Example format:

https://www.google.com/maps?q=LATITUDE,LONGITUDE

Store the location with the corresponding heart-rate/emergency record.

Do not permanently track the user's location in the background. Only obtain location when required for an analysis/emergency event.

9. Database

Create a secure database structure.

Suggested tables:

profiles

id

user_id

full_name

email

created_at

emergency_contacts

id

user_id

full_name

phone

email

created_at

updated_at

heart_rate_history

id

user_id

bpm

status

recorded_at

emergency_trigger

location

created_at

Use authentication-based security/RLS so users can only access their own records.

10. Notifications

Create notification settings for:

Important alerts

Emergency alerts

Allow users to enable or disable non-critical notifications.

Emergency functionality should be clearly separated from normal application notifications.

11. Profile

Create a Profile page showing the logged-in user's basic information.

Include options for:

Edit profile

Change password

Notification settings

Language

Dark mode

Delete account

Logout

12. Settings

Include:

Light/Dark mode

English

Telugu

Hindi

Notification preferences

Account management

The UI should update correctly when the user changes these settings.

13. Navigation

Use a mobile-style bottom navigation or responsive navigation containing:

Home

Heart

Emergency Contacts

Profile

The Emergency button should remain easy to access.

14. UI Design

Use a professional healthcare design.

Requirements:

Clean modern interface

Teal/green healthcare accents

Heart icon/logo

Rounded cards

Clear BPM display

Clear status indicators

Red emergency controls

Responsive design

Good spacing and typography

Accessible buttons and forms

Mobile-first layout

Avoid making the application look like a generic admin dashboard.

15. Important Functional Requirements

The application must not use hardcoded emergency contacts.

All contacts must come from the currently logged-in user's database records.

All heart-rate history must be associated with the logged-in user's ID.

The emergency alert system must work automatically through the backend.

Do not expose SMS/email API keys in frontend JavaScript.

Do not open a manual email compose window when an emergency alert is triggered.

The system should show clear success or failure messages when an alert is sent.

16. Testing

Make the application easy to test using these BPM values:

75 BPM → Normal → No emergency alert

110 BPM → High → Emergency alert

120 BPM → High → Emergency alert

135 BPM → Dangerous → Emergency alert

Test that:

The reading is saved.

The correct status is displayed.

The correct message is displayed.

The user's location is captured.

The Google Maps link is generated.

The emergency contacts are retrieved from the logged-in user's account.

SMS is sent automatically.

Email is sent automatically.

The alert status is recorded in history.

Another user cannot access these records.

Project Goal

The final application should demonstrate a complete Heart Monitoring Application with user authentication, BPM analysis, heart-rate history, emergency contacts, location sharing, and automatic emergency SMS/email alerts.

The application should be structured as a real-world full-stack project rather than only a frontend prototype.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://heart-monitoring.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d3804c99-edb5-4352-95df-46bf2ff17e72).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
