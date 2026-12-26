# Set up your own private Google tracker

**Benefits Helper development 0.5.1 · Apps Script connector 1 · archive 1**

Use one publishing installation for your own Amex logins. After setup you can read your private spreadsheet anywhere you can sign in to Google. A friend needs their own installation, private Sheet, standalone script, deployment and keys. Never exchange pairing values, copied browser storage or a populated Sheet.

**Validation status** — The launcher and connection choices were tested in Tampermonkey 5.5.1 on fictional pages. The publishing tests use simulated manager APIs and an in-process Apps Script and Sheets service. Pairing, Google consent, actual redirects, spreadsheet formulas, quotas and live card data still need the owner checks below. Keep real sync off until the example and revocation checks pass.

## 1. Prepare your browser

1. Use a private browser profile on a trusted computer, current Chrome and current Tampermonkey. Allow user scripts as required by your browser. Use this tool only for authorized read-only activity on your accounts.
2. [Install the development userscript](https://raw.githubusercontent.com/danseitz/amex-benefits-dist/main/development/amex-benefits-manager.user.js) or update the existing development installation. Confirm **0.5.1** and keep only one edition enabled. This fixes the missing launcher in 0.5.0 with Tampermonkey’s default settings. Keep existing storage and connector 1. No Google redeployment is required for this update.
3. Sign in to Amex normally. The dashboard reads eligible cards automatically unless disabled. Open **Benefits Helper → Settings**. Saving the local tracker and sending to Google are separate choices. Neither is needed for the fictional test. You can leave the local tracker off until step 6.
4. Expand **Connect Google Sheets**. Click **Prepare installation**. In the Tampermonkey dashboard open the installed script’s **Storage** tab. If needed, choose **Settings → Config mode → Advanced** in Tampermonkey first. Find the `abm.google.device` value beginning with `p_`. Copy just that installation code. Leave the rest of storage alone.

If Settings says **Local only**, the dashboard works but publishing is locked. To use Google with Tampermonkey 5.5.1, open its Dashboard → Settings, choose **Advanced** for Config mode, then **Security → Sandbox Mode → All**. Save that section and reload the overview once. This setting applies to every userscript in that browser profile. Record the old setting so you can restore it. A separate browser profile is an option if you prefer to keep other scripts untouched. If **Connect Google Sheets** still does not appear, stop before pairing. Do not change the site's security policy.

Never paste credentials into Amex, the browser console, the userscript source, screenshots or a support report. If your manager lacks a private Storage editor, stop before generating a key.

## 2. Create the private destination

1. In your own Google account, create a [blank spreadsheet](https://sheets.new). Choose a name such as *Amex Benefit Tracker*. In **Share** keep General access **Restricted**, with only you listed. Save its normal edit URL.
2. In **File → Settings**, set the Sheet’s time zone to the calendar you use for Amex. Choose United States locale for the provided USD formulas. The connector sets recalculation to changes and hourly. Check it under **Calculation**. A browser in a different time zone can roll over on a different local day.
3. Create a **new standalone project** at [Apps Script](https://script.google.com/home). Keep the project private too. A script editor can read its properties and change the code.
4. From the same release, open [Code.gs](Code.gs) and [appsscript.json](appsscript.json). Use **Raw** to copy each complete file. Replace the starter code in `Code.gs`. In **Project Settings**, enable **Show “appsscript.json” manifest file in editor**. Replace that manifest and save both files.
5. Confirm **Services → Google Sheets API v4** is enabled under the name `Sheets`. The manifest declares it. For a project linked to a standard Google Cloud project you may also need to enable the Google Sheets API in that project. No external web server, Cloudflare, custom domain, service account or OAuth companion is needed.

## 3. Deploy as the owner

1. Use **Deploy → New deployment → Web app**. Choose **Execute as me** and **Who has access → Anyone**, including callers without a Google login. This applies only to the web app. Keep the spreadsheet and script private.
2. Review and authorize your own code in Google. The only explicit OAuth scope is [spreadsheets](https://developers.google.com/workspace/sheets/api/scopes), which grants broad read/write access to your spreadsheets. The connector restricts its own operations to the configured Sheet. The scope itself is broader. If the project, scope or publisher is unexpected, stop.
3. Copy the resulting web app URL ending in `/exec`. A test deployment ending in `/dev` will not work. If your account administrator disallows anonymous web apps, this connection mode is unavailable. Leave sync off.
4. The URL alone grants no read access. Anonymous requests can consume web app quota. An unconfigured project cannot publish. Google tokens remain in Apps Script.

## 4. Pair outside Amex

1. Download [pair.html](pair.html) using GitHub’s **Download raw file**. Save it with the `.html` extension and open it directly from disk in a trusted browser. Its address must begin with `file:`. It makes no network requests. You can disconnect from the internet while using it. Use the reviewed release file only.
2. Enter your installation code, spreadsheet edit URL and web app URL. Click **Generate pairing** once. The file uses Web Crypto to create a device secret, pairing generation and independent server integrity key.
3. In **Apps Script → Project Settings → Script Properties** add **ABM_SETUP**. Paste the entire first JSON object as its value. Save. In the editor select **activatePublisher** and click **Run**. Approve the documented scope if prompted. This initializes the dedicated tabs and consumes ABM_SETUP. Leave the generated `ABM_OWNER` property private and unchanged.
4. In the **Tampermonkey** Storage editor, replace only the `null` value of `abm.google.pair` with the second JSON object. Keep its braces, leave all other values untouched and save. If your editor expects text, the exact JSON string is also accepted. Never paste the whole storage object into a new script. Do not save a copy in the Sheet.
5. Clear the pairing page, close it, clear the clipboard and any clipboard history containing the keys. Keep browser storage backups and extension sync private. The script does not use website storage for this configuration.
6. Reload the supported Amex page when you are ready. Check **Benefits Helper → Settings** for **Test connection**. This is an explicit pairing for that installation. Signing in to the same Google account on a second computer does not create a publisher.

## 5. Test before sending personal data

Keep every login unchecked.

1. Open **Test connection → Test with fictional data**. Tampermonkey may ask for access to exactly `script.google.com` and `script.googleusercontent.com`. Decline unrelated domains. The script sends a deliberately invalid proof, then the signed example twice to test a rejected request and idempotent replay.
2. Expect **Test passed**. Use **Open Google tracker**. Check that **Example** contains Sample Rewards, Resy Credit with $180 used and $20 left, and Equinox Credit with no invented balance. Check that your other spreadsheets did not change. A test never populates the personal Credits tab or counts as a successful personal sync.
3. Run **revokePublisher** from the Apps Script editor. Repeat **Test with fictional data**. Expect a reconnect warning and unchanged Example data. Do not enable sync if a revoked device succeeds.
4. In Settings choose **Disconnect**. Reuse the same installation code, spreadsheet and deployment. Generate a fresh pair in step 4 and repeat the successful example. Only the designated device can rotate into that workspace. You do not need a new deployment for a key rotation.
5. If any step fails, keep personal publishing off. Report only the script version, step and short status. Never share URLs, IDs, saved archives, raw storage or credentials.

## 6. Choose what syncs

1. Enable the **Amex Benefit Tracker** on this device if needed. It retains the latest accepted reading per login and exact card until cleared or revoked. Anyone using that browser profile on a supported ready page can open it without a passcode. Name each login in Settings to distinguish them. The live drawer still expires after 30 minutes. A silent session change can escape detection. Stop if the wrong cards appear.
2. In the Google section check the logins to include and confirm that you checked your private Example tab. Choose **Enable sync**. The first publish uses saved readings. This includes hidden cards and credits, names, masked last five, enrollment, reported airline, dates and amounts. Search filters do not limit this selection.
3. Check **Last synced** and open the spreadsheet. Compare **Cards → Last observed from Amex** with a local collection time. A failed update leaves the earlier successful observation in place. Check **Summary**, **Credits** and **History**. The Credits tab has filters. Blank amounts are unavailable. A genuine reported zero stays zero. Dates and usage come from Amex. The Sheet calendar controls the current display.
4. Ordinary completed collections publish automatically for included logins. **Sync now** sends saved readings and pending changes without reading Amex. Use it for nickname and visibility changes between runs. Signing into another Amex login normally makes it eligible for selection after successful local collection. Newly discovered logins start excluded.
5. Put manual comments in **Notes**. Summary, Credits, Cards, History, Example and the hidden `_ABM` tab are managed. Do not rename or edit them. Hidden rows and tabs provide no access control. Excluding a login from future sync leaves previously published rows intact.

## Updates and troubleshooting

A Tampermonkey update does **not** redeploy Apps Script. Check [protocol and limits](protocol.md) before updating. Keep a private backup of the Sheet and a local **Download JSON** archive. Replace both source files in the existing private project from the compatible release. Save, then use **Deploy → Manage deployments → Edit → New version → Deploy**. Keep the same deployment, owner, access setting, Script Properties and Sheet. Pause publishing by unchecking every selected login and choosing **Save selection** before an upgrade. Repeat the fictional test before restoring selections. Record the prior deployment version so you can select it again if needed.

| Message or problem | What to do |
| --- | --- |
| Local only or no Storage tab | Follow the browser steps above. Leave publishing off until Tampermonkey provides isolated execution and its Storage editor. |
| Check pairing | Check both generated values, the same device code and the saved Storage object. Rotate if in doubt. |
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
