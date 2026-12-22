# App Store: listing draft and submission notes

Everything to type into **App Store Connect** (appstoreconnect.apple.com) when the app is
submitted, plus how the App Store version is built. See also KIDS_CATEGORY.md (Apple's kids
rules, all met) and PRIVACY.md.

## How the App Store version is made
- `npm run build:app` builds the game into `dist-app/` (no service worker: everything is inside
  the app) and copies it into the iPad project in `ios/` (Capacitor 9, Swift Package Manager,
  no CocoaPods needed).
- `npm run icons` also writes the app icon (1024 x 1024, no transparency, as Apple requires) and
  the launch screen into `ios/App/App/Assets.xcassets/`.
- Only a Mac (Xcode) can turn `ios/` into an app file: a GitHub Actions Mac builds it in the
  cloud and uploads it to TestFlight (`.github/workflows/ios-testflight.yml`, started by hand).
  One-time Apple + GitHub setup and how to install: TESTFLIGHT.md.
- The app runs on **iPad and iPhone**, **landscape only**, full screen, status bar hidden, iOS 16 or newer.
  (Once a version with iPhone support is on the store, Apple doesn't allow removing it again.)
  Saves use the app's own storage (Capacitor Preferences), which iPadOS never clears.
- Version: `MARKETING_VERSION` (1.0) and `CURRENT_PROJECT_VERSION` (the build number: must go
  up by one for every upload) in `ios/App/App.xcodeproj/project.pbxproj`.

## Decisions to confirm before the first upload
| Item | Draft | Note |
|---|---|---|
| Bundle ID | `com.tnelsonsb.kidsgame` | **Permanent** once the app record is created. |
| App name (store) | theos game | Registered in App Store Connect as "theos game" (Apple refused "Theo's Game"). It can be edited before submitting (App Information → Name), e.g. to "Theos Game" if Apple accepts it. |
| Name under the icon | Theo's Game | `appName` in capacitor.config.ts; can change any time. |
| Price | Free | Kids Category apps can be free or paid; no in-app purchases. |
| App icon | pizza + fire truck + crane (art/icon.svg) | One picture from each world. |

## Store listing (draft)
**Subtitle** (30 max): Cook, build and play
**Category**: Games → Kids → Ages 5 and Under (secondary: Education, optional)
**Age rating questionnaire**: answer "None" to everything → 4+.

**Promotional text** (170 max):
Make a pizza, build a fire truck, help Bear build a house! A gentle play-and-make game for
little hands: no reading, no ads, nothing to buy.

**Description**:
Little chefs and builders, welcome! Theo's Game is a calm, cheerful play-and-make game for
children aged 2 to 5.

THE KITCHEN: stretch pizza dough, swirl the sauce and add toppings. Bake cupcakes, flip
pancakes, build a sandwich, blend a fruit smoothie. Then serve it all to a very hungry Bear.

THE GARAGE: put together a fire truck, a monster truck, a race car or a police car. Paint it
any color, stick on fun extras, then take it for a drive.

THE BUILDING SITE: dig with the excavator, fill the dump truck, mix and pour cement, lift
walls and a roof with the crane, then watch Bear move into his new house.

MADE FOR LITTLE ONES
• No reading needed: a friendly voice and a pointing hand show the way
• One finger is all it takes; big pictures, things snap into place
• Nothing is ever wrong: no timers, no losing, no game over
• Stickers to collect in a sticker book

MADE FOR PARENTS
• No ads, no in-app purchases, no links out of the app
• Collects no data at all; works completely offline
• A parents' area behind a grown-up gate: sound, voice, the child's name, and an optional
  play-time limit with a sleepy goodnight screen

**Keywords** (100 max, commas, no spaces needed):
toddler,preschool,cooking,pizza,trucks,construction,builder,kids games,2 year old,3 year old,4

**Support URL**: https://github.com/tnelsonsb/Kids-Game/issues
**Privacy Policy URL**: https://tnelsonsb.github.io/Kids-Game/privacy.html
**Copyright**: 2026 (your name or business name)

## App Privacy ("nutrition label")
Data collection: **No, we do not collect data from this app.** Result: "Data Not Collected".

## Screenshots
- iPad 13-inch screenshots are required: 2064 x 2752 or 2048 x 2732, landscape is fine
  (2752 x 2064 / 2732 x 2048). Up to 10; 3 to 5 is plenty.
- With iPhone support, iPhone 6.9-inch screenshots are required too: 1320 x 2868, landscape
  2868 x 1320 (or 6.5-inch 2778 x 1284).
- Real gameplay only, no words over them aimed at kids. Ideas: pizza toppings, Bear eating,
  painting the fire truck, the crane lifting the roof, the sticker book.
- **Ready to upload:** `art/store/ipad/` (2752 x 2064) and `art/store/iphone/` (2868 x 1320), real
  gameplay of the 3D version, in the order they are numbered. Use them only once 3D is switched on
  in the app: Apple wants the pictures to match what people get.

## Notes for Apple's reviewer (App Review Information)
> Theo's Game is a no-text play-and-make game for ages 2 to 5. There is no login, no network
> use, no purchases and no external links. The parents' area is behind a parental gate: press
> and hold the small gear in the top-right corner for 3 seconds, then tap the number written
> in words. To leave a game, press and hold the small house in the top-left corner for
> 1 second.

Sign-in required: No. Contact: your name, phone and email (only Apple sees these).

## Before every upload
1. `npm run build:app` (and `npm run icons` if the icon changed).
2. Raise the build number.
3. Play it through TestFlight on the iPad, including once in airplane mode.
