# AnumatiDPI: Consent Connection

Frontend task for the connection **"Felicitation between Kaveri and LIC Insurance"**, hosted by
LIC Insurance (Host) with Kaveri Hospital as Guest. All data is mocked; there is no backend.

## Run the web app (React)

Needs Node 20 or later.

```bash
cd web
npm install
npm run dev      # http://localhost:5173
npm test         # business-rule tests
npm run build    # production build in web/dist
```

## Requirements covered

| Requirement | Where to see it |
|---|---|
| Host / Guest switch | Top bar |
| Connection name, direction, status badge | Connection card (Established / Revoked) |
| Host Obligations, Select Resource popup, Submit | Host view, "Shared by me" |
| Consent artefact View with data token | "View consent artefact" on every obligation |
| Approve / Reject with Save, colour-coded status | Guest view; Host can also review Guest data |
| Revoke with confirmation, then all actions disabled | "Revoke connection" |
| Mobile-friendly | Single column, 44px main buttons, popups become bottom sheets |

## Try it

1. As **Host**, select a resource for each obligation and press **Submit**.
2. Switch to **Guest**, view an artefact, choose Approve or Reject and press **Save**.
3. Press **Revoke connection** and confirm.

State lives in memory. **Reset demo data** (or a page reload) starts again.

## Design decisions

- Business rules are in one pure reducer (`web/src/state/connectionReducer.js`), so a revoked
  connection ignores every action even if a button were left enabled.
- Only the receiver can approve or reject, and only after submission.
- Submitting a different resource resets the status to Pending and issues a new token.
- The receiver never sees a resource that was picked but not submitted.
- "All actions" after revoke includes View. Switching role or tab still works so both sides can
  be checked.
- Status uses text and an icon as well as colour.
- esbuild is used for the build to keep dependencies minimal.

## Mobile app (React Native, Expo): Consent Artefact review

Source is in `mobile/`. Create an Expo project and copy the source into it:

```bash
# from the repository root
npx create-expo-app@latest consent-mobile --template blank
cp -r mobile/App.js mobile/src consent-mobile/
cd consent-mobile
npx expo install react-native-safe-area-context
npx expo start    # scan the QR code with Expo Go
```

It has the Host / Guest switch, status badges, artefact view with token, Approve / Reject with
Save, and revoke with confirmation.

## Demo

- Web recording: [`media/web-demo.mp4`](media/web-demo.mp4)
- Web screenshots: `media/`
