# Amex Benefits Tracker

A Tampermonkey dashboard for monitoring American Express benefits. Development **0.6.5** adds **Quick enroll** for a currently matched card with an explicitly unselected airline. Collection remains read-only. Use only with accounts and actions you are authorized to manage.

**Settings → Benefit enrollment** is local to this login on this browser.

- **Take me to the enrollment screen** is the default. Quick enroll opens Amex in a new tab. Review the card and terms and complete the form yourself.
- **Attempt automated enrollment** is optional. Open a fresh card from the live drawer, keep the original tab open and pick the airline on Amex. Check the exact card, airline and terms. Choosing **I agree and submit** authorizes one real checkbox and submission attempt for that card. Your choice can affect both the airline fee credit and bonus and may be difficult to change. Never confirm just to test the button.

The handoff lasts at most two minutes and the reading must be under five minutes old. If the review button does not appear, use Amex manually. **Open benefits** leads to the card's benefits list when a direct route is uncertain. The URL contains a card parameter and may remain in browser history. Do not share it.

Check the outcome on Amex and refresh just that card in the tracker. A click cannot establish success. If a response is unclear, check with Amex before trying again. No automatic resubmission or bulk enrollment. The new workflow has been exercised on fictional forms. Live compatibility is unconfirmed.

iPad support is experimental. A stalled overview can show **Copy details** for one minute. Only technical startup outcomes are copied. If the browser blocks page access, respect the restriction. On an untested manager, choose Not now for saving and leave Google disconnected. Existing connector 2 installations need no redeployment. The installation is still called Amex Benefits Manager. Optional Google sync starts disconnected and requires isolated Tampermonkey execution.

- [Install or update the development userscript](https://raw.githubusercontent.com/danseitz/amex-benefits-dist/main/development/amex-benefits-manager.user.js)
- [Set up your own private Google Sheet](google/google-sheets-setup.md)
- [Apps Script source](google/Code.gs) · [Manifest](google/appsscript.json) · [Offline pairing file](google/pair.html) · [Protocols 1 and 2](google/protocol.md)

Already connected on one computer? [Update the existing Apps Script deployment](google/google-sheets-setup.md#already-connected-on-one-computer) once. Then **Copy invite** on your original computer, **Join tracker** on the new one, compare codes, approve and **Finish joining**. The ten-minute invite is private. Approval grants read and update access to selected logins, including hidden credits. Use a separate deployment for each owner.

The local tracker is optional and accessible without a passcode in your browser profile. Turning on Google sync is a separate choice. You supply your own private spreadsheet, standalone Apps Script project and publishing installation. No shared account, hosted backend or AI service is involved.

The script checks observed account and card consistency. A silent change of login can escape detection. Always check that the displayed cards belong to the intended login. Stop if anything looks wrong. Never share private archives, browser storage, setup values or account screenshots.

These files are generated together from one source revision. A Tampermonkey update does not redeploy Apps Script. The [setup guide](google/google-sheets-setup.md) distinguishes synthetic testing from the checks needed on your installation.
