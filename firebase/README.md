# ShebaMate Firebase foundation

This folder is a planning and safety checkpoint. It does not change the customer app, Admin Panel, Firebase project, Firestore data, or APK.

## Verified project context

- Firebase project ID: `shebamate`
- Firestore database: `(default)`, Standard edition, Spark plan (confirmed by the owner in Firebase Console)
- Customer page: `/index.html`
- Admin page: `/admin/index.html`
- The Admin page currently uses Firebase Authentication sign-in and checks one configured administrator UID in client code.
- Neither page currently reads from or writes to Cloud Firestore.

## Proposed Firestore collections

| Collection | Purpose | Main fields |
|---|---|---|
| `bookings` | Booking requests and order status | customerName, phone, serviceId, serviceNameSnapshot, priceSnapshot, serviceAreaId, address, preferredDate, preferredTime, notes, status, createdAt, updatedAt |
| `services` | Admin-managed services | name, description, price, enabled, sortOrder, imagePath |
| `serviceAreas` | Areas where service is available | name, enabled, sortOrder |
| `banners` | Five top banners and one bottom banner | placement, title, imagePath, enabled, sortOrder |
| `offers` | Offers shown to customers | title, message, imagePath, enabled, startsAt, endsAt |
| `notifications` | Customer-visible offer/update records | title, body, type, enabled, createdAt |
| `appConfig` | Public app settings only | supportWhatsApp, maintenanceMode |

Store uploaded image files in Firebase Storage; store only their Storage paths/metadata in Firestore. Do not store image data as base64 in Firestore.

## Security design decisions

1. Customer browsing and booking must not require customer OTP/login, per the product decision.
2. Admin access must be enforced by Firestore Security Rules, not only by hiding the Admin Panel UI.
3. A customer with no sign-in cannot safely be trusted to write arbitrary documents directly to Firestore. The preferred production design is a server-side booking endpoint (for example, a callable/HTTP Cloud Function using the Admin SDK) that validates and rate-limits submissions. Firebase App Check is an additional abuse barrier, not a replacement for authorization.
4. Cloud Functions deployment may require upgrading the Firebase project to the Blaze billing plan. Do not upgrade or enable billing without the owner's explicit approval.
5. Do not deploy permissive rules such as `allow read, write: if true`.
6. Do not deploy any rules or connect the live app until the administrator UID, exact data fields, and server-side booking approach are confirmed.

## Current status

- [x] Repository inspected
- [x] Separate working branch created: `firebase-foundation`
- [x] Initial collection and security design documented
- [ ] Confirm administrator identity/UID and intended Admin sign-in account
- [ ] Confirm whether the owner approves a billing-enabled server endpoint if required
- [ ] Implement and test Firestore rules
- [ ] Implement Storage rules and image upload
- [ ] Connect Admin Panel
- [ ] Connect customer booking flow
- [ ] Test with non-admin and admin accounts before release

No Firebase console settings, live database records, existing app files, or APKs have been modified by this planning document.
