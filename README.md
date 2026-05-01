# MechGo Mobile

This is a separate mobile-first MechGo prototype inspired by the speed and clarity of modern on-demand apps. It uses MechGo's own visual language, service categories, mechanic cards, booking summary, map-style context, and bottom navigation.

Open `index.html` in a browser to try it. The prototype is static and interactive, with all behavior handled in `app.js`.

## What It Focuses On

- Fast service selection
- Clear current location
- Nearby mechanic comparison
- ETA and upfront estimate
- Persistent booking summary
- Bottom navigation suited for one-handed phone use
- App manifest and icon for mobile/PWA polish
- First-open sign-in screen
- Google and Apple sign-in style actions
- Create account and forgot password flows
- Logged-in settings page with profile, vehicle, payment, notification, location, safety, and security sections

## Account Linking

Mobile-created customer accounts are written to the same browser storage keys used by the web app and admin portal:

- `mechgo-auth-accounts`
- `mechgo-customer-profiles`
- `mechgo-auth-session`
- `mechgo-active-customer`

For the static prototype, serve the web app and mobile app from the same local origin so this shared account data appears across both surfaces. In production, this should move to the backend API/database.
