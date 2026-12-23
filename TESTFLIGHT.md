# Getting the app onto the iPad with TestFlight

GitHub lends us a Mac in the cloud that builds the app (`.github/workflows/ios-testflight.yml`)
and uploads it to Apple. Apple's **TestFlight** app then installs it on the iPad. The steps in
part 1 are done **once**; after that, a new build is one button (part 2).

Apple renames buttons now and then; if one isn't exactly where described, look for the
closest match.

## Part 1: one-time setup (about 20 minutes)

### 1. Register the app's ID
1. Go to **developer.apple.com/account** and sign in.
2. **Certificates, IDs & Profiles** → **Identifiers** → the blue **+**.
3. Choose **App IDs** → Continue → **App** → Continue.
4. Description: `Theo's Game`. Bundle ID: **Explicit**, `com.tnelsonsb.kidsgame`.
5. Leave every capability unticked → Continue → **Register**.

### 2. Find your Team ID
On developer.apple.com/account, open **Membership details**. Copy the **Team ID**
(10 letters/numbers, like `AB12CD34EF`). Keep it for step 5.

### 3. Create the app in App Store Connect
1. Go to **appstoreconnect.apple.com** → **Apps** → the **+** → **New App**.
2. Platform: **iOS**. Name: `theos game` (what Apple accepted).
   Primary language: English (U.S.). Bundle ID: pick `com.tnelsonsb.kidsgame`.
   SKU: `theos-game` (a private label only you see). User access: Full Access.
3. **Create**. (Nothing is public yet: the app only goes on the store when you submit it.)

### 4. Make a key that lets GitHub upload builds
1. In App Store Connect open **Users and Access** (a tile on the App Store Connect home page;
   direct link: appstoreconnect.apple.com/access/integrations/api, best on a computer, since a
   narrow screen hides it) → **Integrations** → **App Store Connect API** → **Team Keys**.
   The first time, click **Request Access** and accept; Apple may take a little while to approve it.
2. Click **+** (Generate API Key). Name: `GitHub build`. Access: **Admin**
   (Xcode needs it to make its own signing certificate).
3. **Download** the key: a file named `AuthKey_XXXXXXXXXX.p8`. Apple lets you download it
   **only once**, so keep it somewhere safe (not in the game folder).
4. On the same page, copy the **Issuer ID** (long, with dashes, above the list) and the key's
   **Key ID** (10 characters, in the list).

### 5. Give the key to GitHub (private secrets)
On github.com open the repo **tnelsonsb/Kids-Game** → **Settings** → **Secrets and variables**
→ **Actions** → **New repository secret**. Make four secrets (the names must be exact):

| Name | Value |
|---|---|
| `APPLE_TEAM_ID` | the Team ID from step 2 |
| `APPSTORE_ISSUER_ID` | the Issuer ID from step 4 |
| `APPSTORE_KEY_ID` | the Key ID from step 4 |
| `APPSTORE_KEY_P8` | the whole `.p8` file: open it with Notepad, select all, copy, paste (including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` lines) |

Secrets are hidden: nobody (including the public, and Claude) can read them back, and the build
only uses them on GitHub's Mac. Never paste them into a chat, an issue or a file in the repo.

## Part 2: make a build (every time you want a new version on the iPad)
1. github.com → the repo → **Actions** → **iPad app → TestFlight** (left side) →
   **Run workflow** → **Run workflow**.
   If a build waits 15 minutes and then fails without running any step, GitHub had no free
   Mac: run it again with **Which Mac builds the app** set to **Intel**.
2. It takes about 10-20 minutes. Green tick = uploaded. Red cross = tell Claude, it can read
   the error log.
3. Apple then checks the build for 5-15 minutes. You get an email when it's ready.

## Part 3: install on the iPad (first time)
1. In App Store Connect → your app → **TestFlight**. If the build shows "Missing Compliance",
   it shouldn't (the app already tells Apple it uses no special encryption), but if it does,
   click it and answer **None of the algorithms mentioned above**.
2. **Internal Testing** → **+** to make a group (e.g. `Family`) → add yourself
   (your Apple Account must be a user of your developer team, which the account holder is).
   Add the build to the group.
3. On the iPad: install **TestFlight** from the App Store, sign in with the same Apple Account,
   and the email invite (or the TestFlight app itself) offers **Install**.
4. Later builds show up in TestFlight automatically; tap **Update**.

TestFlight builds expire after 90 days; just run part 2 again.
