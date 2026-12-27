# Set up your private Google tracker

**Amex Benefits Tracker development 0.6.6 · Apps Script connector 2 · archive 1**

For viewing only, open your private spreadsheet while signed into Google. You can read it without Amex or Tampermonkey. To use the full tracker on another browser and send updates back, follow the pairing steps below.

[Install or update the userscript](https://raw.githubusercontent.com/danseitz/amex-benefits-dist/main/development/amex-benefits-manager.user.js) on each trusted computer. The Tampermonkey entry remains **Amex Benefits Manager**. Keep one edition enabled. Check **0.6.6** and open Amex normally. Use only with accounts and activity you are authorized to manage.

**Test status**

Two isolated browser installations completed the steps against a simulated connector and fictional accounts. Google consent, deployment, real redirects, quotas and your private Sheet still need your check.

## Already connected on one computer

If you already deployed connector 2 with 0.6.0 through 0.6.5, update only the userscript. No Google changes are needed. Google pairing still requires isolated Tampermonkey. The optional [single-card airline setting](../README.md) stays on this browser and is never enabled by joining or restoring a tracker.

To upgrade from connector 1, follow these steps.

1. Keep a private backup of Tampermonkey and the Sheet. Note the active deployment version. Wait for current sync to finish.
2. In **Amex Benefits Tracker → Settings → Google Sheets**, expand the status line, then **Update connector → Copy Code.gs**. Open your [existing Apps Script project](https://script.google.com/home). Choose **Editor → Code.gs**, replace its contents and save. The manifest and Google scope are unchanged from 0.5.3.
3. Choose **Deploy → Manage deployments**, select your existing web app, click the pencil, then **Version → New version → Deploy**. Keep the same URL, owner, permissions, Script Properties and Sheet. **Skip activatePublisher** on an existing connection.
4. Choose **Sync now** on your original computer and check the Sheet. If you have only tested the example, [choose your logins](#6-choose-what-syncs) and complete one sync first.

A browser update cannot update Apps Script. Connector 2 still accepts your existing single-device publishing setup. Copying the first invite switches the project to device sync. Older userscripts can no longer publish to that project.

## Pair another device

**Keep this invite private.** It lets a device request access to your private Sheet through your connector. Approval lets it read and update all currently selected logins and future selections, including hidden cards and credits, nicknames, masked last five, airline, enrollment, dates and amounts. It grants no Google Drive sharing rights. Never send anyone an invite, sign-in code, storage value or screenshot of these steps. A friend needs their own project.

1. **Original browser** — In **Settings → Google Sheets**, check the saved selection, then choose **Copy invite**. The invite works once and expires in ten minutes. Transfer it privately between your own devices.
2. **New browser** — Open the tracker on a supported signed-in Amex page. You can leave saving off until pairing. Open **Settings → Google Sheets → Connect Google Sheets → Join tracker**. Paste once into the browser prompt. Clear the clipboard and its history on both devices. You do not need to enter a Sheet URL, paste an owner key or deploy a second project.
3. **Original browser** — Choose **Check request**. Compare the full code on both screens. Only choose **Approve device** if the codes match and you initiated the request. If the code differs or the invite was exposed, choose **Cancel invite**. Start over with a new invite.
4. **New browser** — Choose **Finish joining**. Benefit Explorer opens. Compare a nickname, hidden credit and observation time. Rename a card, choose **Sync now**, then **Sync now** on the original device and check the change. Undo your test edit if needed.

Joining enables local saving on the new browser until you turn it off or clear it. Earlier local copies stay separate if they have different device bindings. Start with a fresh browser profile to avoid a second local copy of the same login. Saved readings do not populate the current Amex visit.

Each approved device has a separate key. The original one controls the selection and up to five additional devices. Use **Revoke** beside the matching device code to stop future connector access. If the code was approved in error, revoke immediately. Previously downloaded copies remain on that device until cleared. The Sheet itself stays restricted to its Google sharing settings.

Normal completed collections for included logins sync automatically. Use **Sync now** to fetch changes between runs or after editing a setting. There is no polling or extra Amex read. **Save selection** on the original device changes what is available after the next successful sync. Exclusion preserves prior Sheet rows and local copies. To cut access immediately, revoke the device.

## First connection for a new owner

Each owner creates a separate private spreadsheet and standalone Apps Script project. Never reuse another person’s invite, setup value or deployment.

## 1. Open setup

Choose **Amex Benefits Tracker → Settings → Google Sheets → Connect Google Sheets**. Use the steps under **Or create a new tracker**.

If you see **Local only**, open **Tampermonkey Dashboard → Settings**. Set Config mode to **Advanced**, then **Security → Sandbox Mode → All**. Save and reload once. This affects all scripts in the profile. Note the previous setting or use a separate profile. If publishing remains unavailable, keep using the local tracker.

## 2. Create a private Sheet and project

1. Click **Create a private Sheet** or open [Sheets](https://sheets.new/). Leave **Share → General access** restricted to you. Under **File → Settings** choose the US locale and your benefit calendar’s time zone. Copy the spreadsheet edit URL. In Amex Benefits Tracker use **Add Sheet URL**.
2. Choose **Open Apps Script** or open [Apps Script](https://script.google.com/home). Create a **New project** and keep it private. In Amex Benefits Tracker choose **Copy Code.gs**. Paste over the starter file and save.
3. Choose the **Project Settings** gear on the left. Under **General settings**, check **Show “appsscript.json” manifest file in editor**. Return to the **Editor** icon and click **appsscript.json** in Files. Use **Copy appsscript.json** to replace its contents. Save. This enables Sheets API v4 under Services. If using a custom Cloud project, also enable its Sheets API.

## 3. Deploy the web app

1. Select **Deploy → New deployment → Web app**. Choose **Execute as me** and **Who has access → Anyone**. This lets the script send signed requests without Google sign-in. The spreadsheet and project stay private. Anonymous requests can consume quota. The URL by itself grants no tracker access. The connector requires signed requests, including for retrieval.
2. Authorize your own project. The [spreadsheets scope](https://developers.google.com/workspace/sheets/api/scopes) grants broad read/write access to your spreadsheets. The connector restricts writes to its configured tracker. Stop if the project, permissions or publisher look wrong.
3. Copy the web app URL ending in **/exec**, then click **Add web app URL** in Amex Benefits Tracker. A test URL ending in /dev cannot work. If your administrator does not allow anonymous web apps, leave publishing disabled.

## 4. Pair once

1. In Apps Script open **Project Settings → Script Properties → Add script property**. Enter **ABM_SETUP** as the property name.
2. In Amex Benefits Tracker click **Copy setup value**. Paste once into that private property’s **Value** field. Save, then clear the clipboard and any clipboard history. Never paste the value into the Amex page, Sheet, source code, chat or console.
3. Click **Code.gs** in the Apps Script editor. Open the function dropdown beside **Debug** (it may show **doPost**), choose **activatePublisher** and click **Run**. This initializes the tracker and consumes the temporary property. Keep ABM_OWNER private. The browser stores its key in Tampermonkey. Google tokens stay in Apps Script. Keep browser backups and clipboard sync private.

**Manual fallback** if copying is blocked. Use the same release’s [Code.gs](Code.gs) and [appsscript.json](appsscript.json) directly. For key setup use **Copy ID** or find the installation ID in Tampermonkey Storage under `abm.google.device`. Download [pair.html](pair.html) and open it locally from disk. Enter that ID and the two URLs. **Generate pairing** creates two values. Put the first in ABM_SETUP and run activatePublisher. In Tampermonkey’s Storage editor replace only the null `abm.google.pair` with the second JSON object. Save, clear the helper and clipboard, then reload. Never replace an active pair. Disconnect and revoke it first.

## 5. Test before sending personal data

Keep every login unchecked until the example and revocation checks pass.

1. Open **Test connection → Test with fictional data**. Tampermonkey may ask for access to exactly `script.google.com` and `script.googleusercontent.com`. Decline unrelated domains. The script sends a deliberately invalid proof, then the signed example twice to test a rejected request and idempotent replay.
2. Expect **Test passed**. Use **Open Google tracker**. Check that **Example** contains Sample Rewards, Resy Credit with $180 used and $20 left, and Equinox Credit with no invented balance. Check that your other spreadsheets did not change. A test never populates the personal Credits tab or counts as a successful personal sync.
3. Run **revokePublisher** from the Apps Script editor. Repeat **Test with fictional data**. Expect a reconnect warning and unchanged Example data. Do not enable sync if a revoked device succeeds.
4. In Settings choose **Disconnect**. Use the same installation, Sheet URL and web app URL. Repeat step 4 and repeat the successful example. Only the designated device can rotate into that workspace. You do not need a new deployment for a key rotation.
5. If any step fails, keep personal publishing off. Report only the script version, step and short status. Never share URLs, IDs, saved archives, raw storage or credentials.

## 6. Choose what syncs

1. Choose **Settings → Enable saving** if needed. Open **Benefit Explorer** in Settings to browse saved readings. It retains the latest accepted reading per login and exact card until cleared or revoked. Anyone using that browser profile on a supported ready page can open it without a passcode. Name each login in Settings to distinguish them. The live drawer still expires after 30 minutes. A silent session change can escape detection. Stop if the wrong cards appear.
2. In the Google section check the logins to include and confirm that you checked your private Example tab. Choose **Enable sync**. The first publish uses saved readings. This includes hidden cards and credits, names, masked last five, enrollment, reported airline, dates and amounts. Search filters do not limit this selection.
3. Check **Last synced** and open the spreadsheet. Compare **Cards → Last observed from Amex** with a local collection time. A failed update leaves the earlier successful observation in place. Check **Summary**, **Credits** and **History**. The Credits tab has filters. Blank amounts are unavailable. A genuine reported zero stays zero. Dates and usage come from Amex. The Sheet calendar controls the current display.
4. Ordinary completed collections publish automatically for included logins. **Sync now** sends saved readings and pending changes without reading Amex. Use it for nickname and visibility changes between runs. Signing into another Amex login normally makes it eligible for selection after successful local collection. Newly discovered logins start excluded.
5. Put manual comments in **Notes**. Summary, Credits, Cards, History, Example and the hidden `_ABM` tab are managed. Do not rename or edit them. Hidden rows and tabs provide no access control. Excluding a login from future sync leaves previously published rows intact.

## Updates and troubleshooting

Use the [existing connection steps](#already-connected-on-one-computer) for an upgrade from 0.5.3. For future updates check [compatibility and limits](protocol.md), keep private backups and deploy the corresponding Apps Script version. Before first pairing, the previous connector can still be selected in **Manage deployments**. Once device sync starts, keep a compatible version. If needed, stop sync and revoke access in Apps Script before restoring a compatible build. Never restore old Script Properties or an earlier hidden tab to roll back a permission change.

| Message or problem | What to do |
| --- | --- |
| Local only | Follow the browser steps above. Leave publishing off until Tampermonkey provides isolated execution. |
| Check pairing | Check the deployment, property name and activation. Revoke, disconnect and pair again if in doubt. |
| Check deployment access or no confirmed receipt | Check the exact `/exec` URL, anonymous access, both Google host permissions and installed version. A login page is never success. |
| Reconnect Google | Check owner authorization, rotation and revocation. Test again with the example. Never send a Google token. |
| Update the Apps Script deployment | The protocol is incompatible. Deploy the matching release before retrying. Local collection remains available. |
| Sync failed, quota reached or tracker busy | Wait until the indicated retry time. Use **Sync now** after recovery. A lost acknowledgement can be retried safely. Avoid repeated clicks. |
| Earlier observation rejected, size limit or damaged tabs | Pause sync. Preserve the Sheet and private JSON file. Check the managed tabs and version. Do not modify sequence numbers or copy display cells into the archive. |
| No Copy invite | Check the original installation, local saving, at least one selected login and a successful sync. Finish any pending upload first. |
| No approval or expired invite | Use Check request on the original device. If needed cancel, disconnect the waiting browser, copy a new invite and compare again. Copy invite again does not extend the deadline. |
| Tracker changed | Use Sync now to fetch the newer version and reapply pending changes. |
| Both devices edited the same setting | Review your changes. Choose Use synced edits or Keep my edits for the conflicting fields. Independent fields merge automatically. |
| Unexpected rows or scope | Stop collection, disconnect, revoke the publisher and check the private tracker before continuing. |

## Disconnect, recover or remove data

- **Disconnect** forgets this browser’s pairing and pending uploads. The local tracker and Sheet stay intact. An already accepted request can finish. Revoke other devices before disconnecting the original browser.
- **Revocation and rotation** — Use **Revoke** on the original browser to block one device. For a lost owner browser or exposed setup key, run **revokePublisher** in the Apps Script editor immediately. This blocks the owner, all paired devices and pending invites. With the original installation still available, disconnect and repeat initial pairing and the example with fresh credentials. Reinvite devices individually. Without the original installation, keep the existing Sheet for reference and start a new private project.
- **Clear this login**, **Turn off & erase** and **Delete all local data** disconnect publishing and discard queued work. They do not delete the Sheet or files you downloaded. Clearing the device removes its installation identity. A replacement device cannot take over this archive. Keep the old tracker read-only and start with a new private project and Sheet. A cleared login gets a new portable identity if collected again. Avoid publishing it into the old Sheet as a duplicate.
- **Download JSON** covers all saved local logins and their portable preferences. **Open JSON** imports a validated file into a temporary, read-only history viewer. It never associates the archive with an active Amex session or enables publishing. Only an approved device invite retrieves editable selected records. Layout, enrollment mode, handoffs, temporary visits, the Explorer usage filter and **Settings → Credit names** stay local. A device name applies across logins in this browser profile. Card and login overrides still sync and take precedence. Use **Reset** on a name or **Delete all local data** to remove a device name.
- **Delete the managed cloud data** only if you intend to remove it. First disconnect. In Script Properties set `ABM_CONFIRM_DELETE` to `DELETE MANAGED TABS`. In the editor run **deleteTrackerData**. This revokes all publishers first and retires the workspace, so old queued operations cannot recreate the rows. Notes and unrelated tabs stay intact. If Sheets refuses deletion the publisher stays blocked. Check the destination before trying again.
- **Disable the web app** in **Deploy → Manage deployments → Archive**. To remove the entire tracker, also delete the Sheet and script project from your Google account and handle Trash, version history and backups according to your retention needs. Google may keep revisions or copies. Deleting tabs alone cannot remove those copies.

[Google web apps](https://developers.google.com/apps-script/guides/web) · [Sheets API](https://developers.google.com/apps-script/advanced/sheets) · [Google quotas](https://developers.google.com/apps-script/guides/services/quotas) · [Tampermonkey requests](https://www.tampermonkey.net/documentation.php?locale=en&q=GM_xmlhttpRequest)
