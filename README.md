# Benefits Helper

A read-only Tampermonkey dashboard for monitoring American Express benefits. Development **0.5.3** adds a remaining-credit pie by card, matching airline colors, compact reading ages and a single-card refresh beside the pencil. It keeps reported balances above the usual allowance and identifies unreadable amounts locally. Clear a nickname and save to return to the official card name. The optional Google Sheets tracker starts disconnected and requires isolated execution. Use only with accounts and activity you are authorized to manage.

- [Install or update the development userscript](https://raw.githubusercontent.com/danseitz/amex-benefits-dist/main/development/amex-benefits-manager.user.js)
- [Set up your own private Google Sheet](google/google-sheets-setup.md)
- [Apps Script source](google/Code.gs) · [Manifest](google/appsscript.json) · [Offline pairing file](google/pair.html) · [Protocol 1](google/protocol.md)

The local tracker is optional and accessible without a passcode in your browser profile. Turning on Google sync is a separate choice. You supply your own private spreadsheet, standalone Apps Script project and publishing installation. No shared account, hosted backend or AI service is involved.

The script checks observed account and card consistency. A silent change of login can escape detection. Always check that the displayed cards belong to the intended login. Stop if anything looks wrong. Never share private archives, browser storage, setup values or account screenshots.

These files are generated together from one source revision. A Tampermonkey update does not redeploy Apps Script. The [setup guide](google/google-sheets-setup.md) distinguishes synthetic testing from the checks needed on your installation.
