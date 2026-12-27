# Amex Benefits Tracker

Development **0.6.6** is a desktop Tampermonkey dashboard for American Express benefits. The installer is still called Amex Benefits Manager.

- [Install or update the development userscript](https://raw.githubusercontent.com/danseitz/amex-benefits-dist/main/development/amex-benefits-manager.user.js)
- [Set up your own private Google Sheet](google/google-sheets-setup.md)
- [Apps Script source](google/Code.gs) · [Manifest](google/appsscript.json) · [Offline pairing file](google/pair.html) · [Protocols 1 and 2](google/protocol.md)

## Track and compare

Sign in normally. **Amex Benefits Tracker** reads eligible cards automatically by default. Change **Read automatically** in Settings. Reading and saving are separate. New installations keep readings temporary until you enable saving or approve Google device pairing. Upgrading preserves your current choice.

Choose **Settings → Enable saving** to keep the latest complete readings for all local logins until erased. Anyone using the same browser profile on a supported, ready page can open them without a passcode. **Settings → Open Benefit Explorer** shows the full-screen comparison. Switch between **By card** and **By credit**.

- **Hide** applies to one card or a matching credit within a single login. Use **Undo** or **Hidden credits** to restore it. These choices also apply in the drawer.
- **Hide fully used** and **Hide over** filter the visible amounts and pie. At 90%, a credit exactly 90% used remains visible. Explorer remembers its filter separately from each login’s drawer. Full exports include hidden and filtered readings.
- **Settings → Credit names** lets you search and rename collected credits, even when hidden. A device name applies to the same program across logins in this installation. Specific card and login names take priority. Device names appear in readable reports and stay out of Google sync and JSON archives.

## Airline selection

Collection is read-only. **Quick enroll** is available only for a fresh, matched card with an explicitly unselected airline. Use only with accounts and actions you are authorized to manage.

**Settings → Benefit enrollment** is local to this login on this browser.

- **Take me to the enrollment screen** is the default. Quick enroll opens Amex in a new tab. Review the card and terms and complete the form yourself.
- **Attempt automated enrollment** is optional. Open a fresh card from the live drawer, keep the original tab open and pick the airline on Amex. Check the exact card, airline and terms. Choosing **I agree and submit** authorizes one real checkbox and submission attempt for that card. Your choice can affect both the airline fee credit and bonus and may be difficult to change. Never confirm just to test the button.

The handoff lasts at most two minutes and the reading must be under five minutes old. If the review button does not appear, use Amex manually. **Open benefits** leads to the card's benefits list when a direct route is uncertain. The URL contains a card parameter and may remain in browser history. Do not share it.

Check the outcome on Amex and refresh just that card in the tracker. A click cannot establish success. If a response is unclear, check with Amex before trying again. No automatic resubmission or bulk enrollment. The new workflow has been exercised on fictional forms. Live compatibility is unconfirmed.

## Optional Google sync

Google sync starts disconnected and requires isolated Tampermonkey execution. Existing connector 2 installations need no redeployment. If you use connector 1, [update the existing Apps Script deployment](google/google-sheets-setup.md#already-connected-on-one-computer) before pairing.

Choose **Copy invite** on your original computer, **Join tracker** on the new one, compare codes, approve and **Finish joining**. The ten-minute invite is private. Approval grants read and update access to selected logins, including hidden credits. Use a separate deployment for each owner.

You supply your own private spreadsheet, standalone Apps Script project and publishing installation. No shared account, hosted backend or AI service is involved.

The script checks observed account and card consistency. A silent change of login can escape detection. Always check that the displayed cards belong to the intended login. Stop if anything looks wrong. Never share private archives, browser storage, setup values or account screenshots.

These files are generated together from one source revision. A Tampermonkey update does not redeploy Apps Script. The [setup guide](google/google-sheets-setup.md) distinguishes synthetic testing from the checks needed on your installation.
