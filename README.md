# Amex Benefits Tracker

A read-only Tampermonkey dashboard for monitoring American Express benefits. Development **0.6.4** adds **Copy details** if startup stalls on the overview. On iPad, check the version and wait 15 seconds after the cards appear. Tap the temporary status to copy a short technical report. If the clipboard is unavailable, select and copy the displayed text. Nothing is sent automatically. iPad support is experimental. In Stay, keep Auto and document-idle, choose Not now for saving and leave Google disconnected. Existing connector 2 installations need no redeployment. Use Settings for automatic reading and temporary clearing. Undo appears briefly after a change. The installation is still called Amex Benefits Manager. Optional Google sync starts disconnected and requires isolated Tampermonkey execution. Use only with accounts and activity you are authorized to manage.

- [Install or update the development userscript](https://raw.githubusercontent.com/danseitz/amex-benefits-dist/main/development/amex-benefits-manager.user.js)
- [Set up your own private Google Sheet](google/google-sheets-setup.md)
- [Apps Script source](google/Code.gs) · [Manifest](google/appsscript.json) · [Offline pairing file](google/pair.html) · [Protocols 1 and 2](google/protocol.md)

Already connected on one computer? [Update the existing Apps Script deployment](google/google-sheets-setup.md#already-connected-on-one-computer) once. Then **Copy invite** on your original computer, **Join tracker** on the new one, compare codes, approve and **Finish joining**. The ten-minute invite is private. Approval grants read and update access to selected logins, including hidden credits. Use a separate deployment for each owner.

The local tracker is optional and accessible without a passcode in your browser profile. Turning on Google sync is a separate choice. You supply your own private spreadsheet, standalone Apps Script project and publishing installation. No shared account, hosted backend or AI service is involved.

The script checks observed account and card consistency. A silent change of login can escape detection. Always check that the displayed cards belong to the intended login. Stop if anything looks wrong. Never share private archives, browser storage, setup values or account screenshots.

These files are generated together from one source revision. A Tampermonkey update does not redeploy Apps Script. The [setup guide](google/google-sheets-setup.md) distinguishes synthetic testing from the checks needed on your installation.
