# App Store Kids Category Checklist

For when Kids Kitchen becomes a native iPhone/iPad app (Capacitor). Based on Apple's App Review
Guidelines **1.3 (Kids Category)** and **5.1.4 (Kids)**, plus the age-rating and privacy
questions in App Store Connect. Re-check Apple's current guidelines before submitting; they
change from time to time.

| Requirement | Status | How Kids Kitchen meets it |
|---|---|---|
| No third-party analytics | ✅ | None in the code. The production build blocks all outside network requests (Content-Security-Policy `connect-src 'self'`). |
| No third-party advertising | ✅ | No ads, no ad SDKs. |
| No links out of the app without a parental gate | ✅ | There are no external links at all. |
| No purchases without a parental gate | ✅ | No purchases at all. |
| Parental gate for anything grown-up | ✅ | Settings are behind a 3-second hold + a reading-based challenge ("tap seven, two, nine" written in words, shuffled keypad). |
| No personal data collected or sent | ✅ | Nothing is sent anywhere. The optional child's name stays on the device. See PRIVACY.md. |
| Privacy policy URL | ✅ (draft) | [PRIVACY.md](PRIVACY.md). Publish it at a stable URL (e.g. the GitHub page) and enter it in App Store Connect. |
| App Privacy "nutrition label" | ✅ | Answer **"Data Not Collected"**. |
| Age band | ☐ choose at submission | Kids Category **"5 and Under"**. |
| Content appropriate for the age band | ✅ | No violence, scary content, text-heavy UI, or user-generated content. |
| Works without network (nice to have) | ✅ | Fully offline after install. |
| No requests for permissions | ✅ | No camera/mic/location/notifications. (Do not add push notifications.) |
| Sign in / accounts | ✅ | None. |
| Third-party fonts/art/audio licenses | ✅ | All art is original. Music and sounds are generated in code. Voice: generated offline with Kokoro (Apache-2.0 model and voices; an original blended "teacher" voice, not a clone of any real person). Keep a note of any CC0 assets added later. |
| Native-port items | ☐ Milestone 10 | Replace web services with native ones (`src/services/index.ts`): Preferences storage, native audio session, Haptics. Make sure the native build has no network permission needs beyond none. |

## Before submitting
1. Run through the game in airplane mode on a real device.
2. Confirm no new packages added analytics or network calls (`npm ls`, and check the CSP still says `connect-src 'self'`).
3. Screenshots: no text overlays aimed at kids; show real gameplay.
4. Review notes for Apple: explain the parental gate ("press and hold the gear in the top-right corner for 3 seconds").
