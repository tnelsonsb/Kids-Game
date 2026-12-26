# App Store Kids Category Checklist

For when Theo's Game becomes a native iPhone/iPad app (Capacitor). Based on Apple's App Review
Guidelines **1.3 (Kids Category)** and **5.1.4 (Kids)**, plus the age-rating and privacy
questions in App Store Connect. Re-check Apple's current guidelines before submitting; they
change from time to time.

| Requirement | Status | How Theo's Game meets it |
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
| Content appropriate for the age band | ✅ | No violence, scary content, text-heavy UI, or user-generated content. The superhero world has no fighting and no villains: the Giggle Gang are moles who take a cake for fun, say sorry and get a slice. The heroes are our own (names, looks and music). |
| Works without network (nice to have) | ✅ | Fully offline after install. |
| No requests for permissions | ✅ | No camera/mic/location/notifications. (Do not add push notifications.) |
| Sign in / accounts | ✅ | None. |
| Third-party fonts/art/audio licenses | ✅ | All art is original. Music and sounds are generated in code. Voice: pre-made clips from ElevenLabs (nothing is sent anywhere during play). The owner confirmed (Dec 2026) that the ElevenLabs plan allows commercial use. The voice is a real voice actor's, from the public ElevenLabs Voice Library (confirmed by the owner, Dec 2026). Do not name the actor or suggest they endorse the game. Keep a screenshot of the voice page and the plan. Keep a note of any CC0 assets added later. |
| Second narrator (the Whoosh Squad) | ☐ owner to check | An ElevenLabs voice chosen by the owner (Dec 2026). Check on its voice page that commercial use is allowed, and keep a screenshot. |
| Apple's privacy manifest | ✅ in the project, not yet built | `ios/App/App/PrivacyInfo.xcprivacy`: no tracking, no data collected; the one listed reason (UserDefaults, CA92.1) is the game's own saves on the device. Added Dec 2026; the next cloud build is its first test. |
| Native-port items | ✅ | Capacitor app in `ios/`: native saves (Preferences) and haptics chosen in `src/services/index.ts`; Web Audio works inside the app. No permissions requested. Listing draft and build steps: APP_STORE.md. |

## Before submitting
1. Run through the game in airplane mode on a real device.
2. Confirm no new packages added analytics or network calls (`npm ls`, and check the CSP still says `connect-src 'self'`).
3. Screenshots: no text overlays aimed at kids; show real gameplay.
4. Review notes for Apple: explain the parental gate ("press and hold the gear in the top-right corner for 3 seconds").
