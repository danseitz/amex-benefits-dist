# Set up your own private Google tracker

**Benefits Helper development 0.5.3 · Apps Script connector 1 · archive 1**

Start in **Benefits Helper → Settings → Connect Google Sheets**. You’ll need two URLs from Google. Benefits Helper takes care of the installation ID and generates your publishing key. Each person needs their own private spreadsheet, standalone Apps Script project, deployment and browser installation.

**Already connected?** Keep your current pairing. To sync balances above the normal allowance, update the existing deployment with the 0.5.3 connector using [the Apps Script dashboard](https://script.google.com/home) and the update steps below. The browser update alone cannot change your Google project.

**Validation status** — Tested with fictional pages, a simulated Google service and a local model of the spreadsheet formulas. You still need to check Google consent, deployment, redirects, quotas and the resulting Sheet in your account.

## 1. Open setup

[Install or update the development userscript](https://raw.githubusercontent.com/danseitz/amex-benefits-dist/main/development/amex-benefits-manager.user.js) on a trusted computer. Confirm **0.5.3** in Tampermonkey. Keep only one edition enabled. Sign in to Amex normally and open the Google section in Settings. Use only with accounts and activity you are authorized to manage.

If you see **Local only**, open **Tampermonkey Dashboard → Settings**. Set Config mode to **Advanced**, then **Security → Sandbox Mode → All**. Save and reload once. This affects all scripts in the profile. Note the previous setting or use a separate profile. If publishing remains unavailable, keep using the local tracker.

## 2. Create a private Sheet and project

1. Click **Create a private Sheet** or open [Sheets](https://sheets.new/). Leave **Share → General access** restricted to you. Under **File → Settings** choose the US locale and your benefit calendar’s time zone. Copy the spreadsheet edit URL. In Benefits Helper use **Add Sheet URL**.
2. Choose **Open Apps Script** or open [Apps Script](https://script.google.com/home). Create a **New project** and keep it private. In Benefits Helper choose **Copy Code.gs**. Paste over the starter file and save.
3. In **Project Settings** enable **Show “appsscript.json” manifest file in editor**. Use **Copy appsscript.json** to replace the manifest. Save. This enables Sheets API v4 under Services. If using a custom Cloud project, also enable its Sheets API.

## 3. Deploy the web app

1. Select **Deploy → New deployment → Web app**. Choose **Execute as me** and **Who has access → Anyone**. This lets the script send signed requests without Google sign-in. The spreadsheet and project stay private. Anonymous requests can consume quota. The web app has no data-reading endpoint.
2. Authorize your own project. The [spreadsheets scope](https://developers.google.com/workspace/sheets/api/scopes) grants broad read/write access to your spreadsheets. The connector restricts writes to its configured tracker. Stop if the project, permissions or publisher look wrong.
3. Copy the web app URL ending in **/exec**, then click **Add web app URL** in Benefits Helper. A test URL ending in /dev cannot work. If your administrator does not allow anonymous web apps, leave publishing disabled.

## 4. Pair once

1. In Apps Script open **Project Settings → Script Properties → Add script property**. Enter **ABM_SETUP** as the property name.
2. In Benefits Helper click **Copy setup value**. Paste once into that private property’s **Value** field. Save, then clear the clipboard and any clipboard history. Never paste the value into the Amex page, Sheet, source code, chat or console.
3. In the Apps Script editor select **activatePublisher** and click **Run**. This initializes the tracker and consumes the temporary property. Keep ABM_OWNER private. The browser stores its key in Tampermonkey. Google tokens stay in Apps Script. Keep browser backups and clipboard sync private.

**Manual fallback** if copying is blocked. Use the same release’s [Code.gs](Code.gs) and [appsscript.json](appsscript.json) directly. For key setup use **Copy ID** or find the installation ID in Tampermonkey Storage under `abm.google.device`. Download [pair.html](pair.html) and open it locally from disk. Enter that ID and the two URLs. **Generate pairing** creates two values. Put the first in ABM_SETUP and run activatePublisher. In Tampermonkey’s Storage editor replace only the null `abm.google.pair` with the second JSON object. Save, clear the helper and clipboard, then reload. Never replace an active pair. Disconnect and revoke it first.

## 5. Test before sending personal data

Keep every login unchecked until the example and revocation checks pass.

1. Open **Test connection → Test with fictional data**. Tampermonkey may ask for access to exactly `script.google.com` and `script.googleusercontent.com`. Decline unrelated domains. The script sends a deliberately invalid proof, then the signed example twice to test a rejected request and idempotent replay.
2. Expect **Test passed**. Use **Open Google tracker**. Check that **Example** contains Sample Rewards, Resy Credit with $180 used and $20 left, and Equinox Credit with no invented balance. Check that your other spreadsheets did not change. A test never populates the personal Credits tab or counts as a successful personal sync.
3. Run **revokePublisher** from the Apps Script editor. Repeat **Test with fictional data**. Expect a reconnect warning and unchanged Example data. Do not enable sync if a revoked device succeeds.
4. In Settings choose **Disconnect**. Use the same installation, Sheet URL and web app URL. Repeat step 4 and repeat the successful example. Only the designated device can rotate into that workspace. You do not need a new deployment for a key rotation.
5. If any step fails, keep personal publishing off. Report only the script version, step and short status. Never share URLs, IDs, saved archives, raw storage or credentials.

## 6. Choose what syncs

1. Enable the **Amex Benefit Tracker** on this device if needed. It retains the latest accepted reading per login and exact card until cleared or revoked. Anyone using that browser profile on a supported ready page can open it without a passcode. Name each login in Settings to distinguish them. The live drawer still expires after 30 minutes. A silent session change can escape detection. Stop if the wrong cards appear.
2. In the Google section check the logins to include and confirm that you checked your private Example tab. Choose **Enable sync**. The first publish uses saved readings. This includes hidden cards and credits, names, masked last five, enrollment, reported airline, dates and amounts. Search filters do not limit this selection.
3. Check **Last synced** and open the spreadsheet. Compare **Cards → Last observed from Amex** with a local collection time. A failed update leaves the earlier successful observation in place. Check **Summary**, **Credits** and **History**. The Credits tab has filters. Blank amounts are unavailable. A genuine reported zero stays zero. Dates and usage come from Amex. The Sheet calendar controls the current display.
4. Ordinary completed collections publish automatically for included logins. **Sync now** sends saved readings and pending changes without reading Amex. Use it for nickname and visibility changes between runs. Signing into another Amex login normally makes it eligible for selection after successful local collection. Newly discovered logins start excluded.
5. Put manual comments in **Notes**. Summary, Credits, Cards, History, Example and the hidden `_ABM` tab are managed. Do not rename or edit them. Hidden rows and tabs provide no access control. Excluding a login from future sync leaves previously published rows intact.

## Updates and troubleshooting

A Tampermonkey update does **not** redeploy Apps Script. In Settings use **Update connector** for the two copy buttons. Check [protocol and limits](protocol.md) before updating. Keep a private backup of the Sheet and a local **Download JSON** archive. Replace both source files in the existing private project from the compatible release. Save, then use **Deploy → Manage deployments → Edit → New version → Deploy**. Keep the same deployment, owner, access setting, Script Properties and Sheet. Pause publishing by unchecking every selected login and choosing **Save selection** before an upgrade. Repeat the fictional test before restoring selections. Record the prior deployment version so you can select it again if needed.

| Message or problem | What to do |
| --- | --- |
| Local only | Follow the browser steps above. Leave publishing off until Tampermonkey provides isolated execution. |
| Check pairing | Check the deployment, property name and activation. Revoke, disconnect and pair again if in doubt. |
| Check deployment access or no confirmed receipt | Check the exact `/exec` URL, anonymous access, both Google host permissions and installed version. A login page is never success. |
| Reconnect Google | Check owner authorization, rotation and revocation. Test again with the example. Never send a Google token. |
| Update the Apps Script deployment | The protocol is incompatible. Deploy the matching release before retrying. Local collection remains available. |
| Sync failed, quota reached or tracker busy | Wait until the indicated retry time. Use **Sync now** after recovery. A lost acknowledgement can be retried safely. Avoid repeated clicks. |
| Earlier observation rejected, size limit or damaged tabs | Pause sync. Preserve the Sheet and private JSON file. Check the managed tabs and version. Do not modify sequence numbers or copy display cells into the archive. |
| Unexpected rows or scope | Stop collection, disconnect, revoke the publisher and check the private tracker before continuing. |

## Disconnect, recover or remove data

- **Disconnect** forgets the local pairing and pending uploads. The local tracker and Sheet stay intact. A request already accepted by the server can finish. **revokePublisher** in the script editor blocks that key on the server. Rotate after any possible exposure. Reconnect using a fresh pair.
- **Clear this login**, **Turn off & erase** and **Delete all local data** disconnect publishing and discard queued work. They do not delete the Sheet or files you downloaded. Clearing the device removes its installation identity. A replacement device cannot take over this archive. Keep the old tracker read-only and start with a new private project and Sheet. A cleared login gets a new portable identity if collected again. Avoid publishing it into the old Sheet as a duplicate.
- **Download JSON** covers all saved local logins and preferences. **Open JSON** imports a validated file into a temporary, read-only history viewer. It never associates the archive with an active Amex session or enables publishing. Full device restore is outside this release.
- **Delete the managed cloud data** only if you intend to remove it. First disconnect. In Script Properties set `ABM_CONFIRM_DELETE` to `DELETE MANAGED TABS`. In the editor run **deleteTrackerData**. This revokes the publisher first and retires the workspace, so old queued operations cannot recreate the rows. Notes and unrelated tabs stay intact. If Sheets refuses deletion the publisher stays blocked. Check the destination before trying again.
- **Disable the web app** in **Deploy → Manage deployments → Archive**. To remove the entire tracker, also delete the Sheet and script project from your Google account and handle Trash, version history and backups according to your retention needs. Google may keep revisions or copies. Deleting tabs alone cannot remove those copies.

[Google web apps](https://developers.google.com/apps-script/guides/web) · [Sheets API](https://developers.google.com/apps-script/advanced/sheets) · [Google quotas](https://developers.google.com/apps-script/guides/services/quotas) · [Tampermonkey requests](https://www.tampermonkey.net/documentation.php?locale=en&q=GM_xmlhttpRequest)
