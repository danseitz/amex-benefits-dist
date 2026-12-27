# Personal tracker protocols

Amex Benefits Tracker development 0.6.6 uses connector 2 and portable archive `abm` version 1. A private Sheet can be read on any device with the owner’s Google access. No shared server is involved. Neither the optional airline action preference nor its one-use handoff is a connector field. The airline field contains the last observed selection only. [Setup and recovery](google-sheets-setup.md).

## Boundaries

A separate opt-in saves the latest complete matched observation locally. Google publication requires an isolated Tampermonkey runtime, a private pairing, a successful example and selected saved logins. For guided pairing, the isolated controller generates a device key locally and copies the server configuration only at the owner’s request. Only joining a second browser requires pasting an invite into the native prompt. Only complete matched observations enter the publishing queue. Partial visit readings stay outside it. No Google error or action triggers an Amex read. The site script can inspect the normal card store, the frame identity and the two existing responses. It has no manager calls or Google code. An isolated controller retains the keys, UI, frame lifecycle and storage. Neither this separation nor a nickname proves continuous authentication.

## Connector 2 and approved devices

**Compatibility.** Development 0.6.0 through 0.6.6 use connector 2. Version 1 requests still work until the owner explicitly starts device sync. The first Copy invite upgrades the active owner configuration. After this, version 1 writes cannot replace newer shared records. Updating the browser alone does not update a deployment. One original installation and up to five approved devices can use a private tracker. Different owners use different deployments.

**Transport.** The same two Google destinations, anonymous HTTPS POST, JSON envelope, exact callback origin and path, HMAC-SHA-256 and signed receipt validation apply. Operations contain exactly `protocol` (2), `device`, `epoch`, `sequence`, `operation`, `type` and `data`. Each device uses its own credential and a positive counter advanced durably before transmission. The server authenticates before and inside a script lock, authorizes the role and consumes the counter before any Sheet read. A repeated signed read receives no data. The owner’s initial `start` uses the version 1 request domain so a compatible older deployment can report VERSION. Other requests use `abt-devices-v2` and replies use `abt-result-v2`, each followed by a newline, the configured Sheet ID, another newline and the exact body. Replies bind protocol, device, epoch, sequence, operation, type, server time and the typed result. Errors never count as success.

| Operation | Permission and effect |
| --- | --- |
| start | The already paired owner enables device sync. |
| invite, devices, cancel | Owner creates one ten-minute invite, checks requests and approved codes, or cancels the pending invite. |
| claim | One valid invite reserves a fresh device and returns a comparison code. No Sheet access. |
| approve, revoke | Owner approves the exact claimant after comparing both codes or revokes one approved credential. |
| pull | An authorized device receives the current revision, an encrypted copy limited to selected logins and a proof of their Sheet projection. Additional devices also receive their own wrapped workspace key. |
| push | An authorized device supplies the expected revision, validated selected archive and corresponding encrypted copy. Only the owner can change the selection. |

The copy string contains a version, deployment, spreadsheet ID, random invitation ID and a short-lived claim secret derived by HMAC. Keep it private. It contains no permanent signing credential, Amex login or benefits. The recipient generates a fresh device, generation and random claim seed. A device-specific HMAC key authenticates the claim response and produces the comparison code. The original device verifies the code and wraps its separate workspace key to that claimant with AES-GCM. The server verifies expiry against its own clock for both claim and approval. Unapproved keys cannot read or write. One approved browser cannot issue invites, see the roster or revoke another. GET, arbitrary operations, arbitrary destinations, unauthenticated reads and remote deletion are unavailable.

**Saved records.** The Google workbook still displays ordinary readable values and stores its validated portable archive. An additional compressed AES-GCM copy binds the exact selected readings, attempts, login and card pseudonyms, matching salts, portable bindings, safe display names, filters and visibility preferences to the Sheet and revision. It contains neither the live visit nor raw issuer IDs, credential fields, unbound legacy rules or the local consent token. Layout, the Benefit Explorer usage filter and device-wide default credit names stay local. Card and login aliases remain portable. The connector never applies a device default. Each device checks the authenticated ciphertext, expanded size, record schemas and reconstructed Sheet projection before applying a change. This extra encryption does not make a shared spreadsheet private. Script editors, approved installations and people with browser storage access must all be trusted.

Each sync pulls before writing. For each exact card the later complete observation wins. Earlier failures never erase a later successful observation. A later failed attempt keeps the last successful figures and dates. Equal times with conflicting records fail closed. Each preference is compared with the last synced value. Independent edits merge. Simultaneous conflicting edits pause for a local choice. The Sheet rejects stale revisions and omissions of previously shared cards in a selected login. A failed or interrupted response is reconciled with a new signed read. No automatic retry loop, background polling or account refresh is involved.

The original device controls the selected set. Once a selection change syncs, excluded records stay in existing Sheet rows and previously saved local copies but are absent from subsequent downloads. Revoke a lost device immediately. Disconnecting locally does not revoke server credentials. Editor-side revocation disables the entire roster. Deleting managed data first revokes access. A previously accepted request can finish. Remote revocation cannot erase another device’s past downloads.

Version 2 adds a 2,400,000-character outer request limit, an encrypted attachment of at most 1,150,000 characters and a 6,000,000-byte expansion limit. The version 1 archive, backing record, row and Sheets batch caps below still apply. Larger or corrupted data stops sync. The local tracker remains usable. A manager write failure triggers best-effort restoration of touched local keys. Tampermonkey cannot guarantee an atomic multi-key transaction across a browser crash.

## Initial owner setup and version 1 wire format

A POST to the configured HTTPS web app uses JSON with exactly `body` and `proof`. The former is the unmodified JSON string of the operation. The latter is the lowercase hexadecimal HMAC-SHA-256 of the UTF-8 string `abm-publish-v1\n`, the configured spreadsheet ID, a newline and that body, using the UTF-8 text of the private 64-character hexadecimal secret as the HMAC key. The reusable secret never travels with a request. The destination is fixed in private Script Properties. A caller cannot nominate a spreadsheet, URL, range or script function.

| Operation field | Meaning |
| --- | --- |
| `protocol` | Integer 1 |
| `device`, `epoch` | Random installation ID and active pairing generation |
| `operation`, `sequence` | Random request ID and strictly increasing positive safe integer within the generation |
| `type` | `test` for the bundled example only or `publish` for selected saved observations |
| `archive` | Validated version 1 structure described below |

Both a proof check before the script lock and a second check inside the lock precede any spreadsheet access. The authorized device and generation must match. Version 1 provides uploads only. A successful response uses the same envelope with the distinct prefix `abm-receipt-v1\n`. Its signed body contains the operation fields except `archive`, plus `syncedAt` in Unix milliseconds. The client requires the expected Google ContentService response origin and path, HTTP 200, bounded JSON, valid receipt signature and exact operation, revision, type, device, protocol and epoch. A bounded error code is never an acknowledgement. A GET returns only a denial.

## Archive version 1

| Layer | Fields |
| --- | --- |
| Envelope | `format` = `abm`, `version` = 1, `createdAt`, `logins` |
| Login | Random `id`, `cards`, `preferences` |
| Card | Random `id`, `product`, string `lastFive` or empty, `type`, `observation`, `attempt` |
| Observation | Random `id`, per-card `order`, `observedAt`, `observedDay`, `benefits`, `periods`, optional prior credit dates in a required `boundaries` array |
| Benefit | Random `id`, portable `join` or null, original safe text `title`, monetary or secondary `role`, enrollment-credit `gap` eligibility, `enrollment`, `airline` |
| Period | `join`, `kind`, `unit`, `start`, `end`, `used`, `target`, `remaining`, `offer` or null. USD uses integer cents. Visits use integer counts. An unavailable tracker has no amount record. A credit may report remaining above its positive target and may then have negative used cents. Preserve the reported numbers. Other rows require nonnegative values and exact reconciliation. |
| Attempt | `at` and `status` of accepted or failed. A failure leaves the observation untouched. |
| Preferences | Login `nickname`, usage filter `usage`, `cardNames`, `hiddenCards`, benefit `aliases` and `visibility` rules. A rule with `card: null` applies within this login. A card rule takes precedence. |

Timestamps are Unix milliseconds. Calendar periods use inclusive YYYY-MM-DD dates. Original text and separately scoped aliases resolve through the same formatter on both sides. The script never computes a limit from a title. The device keeps its private ID mapping, layout, job and editor state. They never travel with the file. Previous local readings without stable benefit relationships receive observation-specific identities. A later matched observation can establish a durable relationship. Imported files open in an isolated historical view. No imported value can create an Amex binding, authorize another installation, replace the library or change a preference.

## Consistency and recovery

In single-device mode the opted-in publisher retains at most one pending payload in Tampermonkey storage, including that payload’s approved data. A normal completed collection, or **Sync now**, can submit it. A lost receipt causes a retry of exactly that operation. The latest identical revision returns the stored receipt. An older revision or a different body at that revision is rejected. A scope change drops old pending work and may skip a sequence number. Deliberate disconnection discards it. One catch-up batch may follow a successful replay if newer readings are waiting. Network failures back off from 5 seconds, quota failures from 60 seconds, up to 15 minutes. There is no polling. A 45-second request deadline aborts the local transport. An already accepted server operation can still finish.

The server keeps a sealed machine record in the managed `_ABM` tab and a generation watermark in Script Properties. The Sheets API commits the projection, machine state and receipt in one atomic batch. A lost response after commit is recoverable. Same-order observations must agree exactly. Lower observation order or a backward timestamp is rejected. No maximum-usage merge occurs. Absent cards and logins stay in place. The tracker retains the last reported amounts per distinct prior period, not a time series of every sync. Notes are separate. Managed cells are outputs only. Manually edited values cannot become issuer observations. A new publication rebuilds them from the sealed record. Damaged machine data stops the writer.

The supported size is at most 16 logins, 120 total cards, 80 per login, 300 catalog entries and 200 periods per card. JSON is also bounded by 1,000,000 characters per publication, 1,900,000 for the backing record, 8,500 rows per managed table and a 3,500,000-character batch ceiling. Whichever limit is reached first controls. Google execution, account and API quotas can impose smaller limits. Oversized writes stop without clearing good data. Use a smaller selection or start a separate fresh project after preserving the old tracker.

The server serializes access to its configured private spreadsheet. Hidden tabs are not a security boundary. A person who can edit the script or read its properties is trusted. A malicious browser extension or compromised owner account is outside these protections. Every owner must review the source and keep access private.
