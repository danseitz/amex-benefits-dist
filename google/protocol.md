# Personal tracker protocol 1

Benefits Helper development 0.5.3 uses connector protocol 1 and archive `abm` version 1. The published 0.5.3 connector also accepts USD credit balances above a positive allowance, including signed net use. Redeploy its Code.gs to handle these records with an older project. Ordinary version 1 data stays compatible. One publishing installation and one private spreadsheet per project. Devices reading the spreadsheet do not need Amex or the script. [Setup and recovery](google-sheets-setup.md).

## Boundaries

A separate opt-in saves the latest complete matched observation locally. Google publication requires an isolated Tampermonkey runtime, a private pairing, a successful example and selected saved logins. For guided pairing, the isolated controller generates a device key locally and copies the server configuration only at the owner’s request. The browser never needs a credential pasted from the clipboard. Only complete matched observations enter the publishing queue. Partial visit readings stay outside it. No Google error or action triggers an Amex read. The site script can inspect the normal card store, the frame identity and the two existing responses. It has no manager calls or Google code. An isolated controller retains the keys, UI, frame lifecycle and storage. Neither this separation nor a nickname proves continuous authentication.

## Wire format

A POST to the configured HTTPS web app uses JSON with exactly `body` and `proof`. The former is the unmodified JSON string of the operation. The latter is the lowercase hexadecimal HMAC-SHA-256 of the UTF-8 string `abm-publish-v1\n`, the configured spreadsheet ID, a newline and that body, using the UTF-8 text of the private 64-character hexadecimal secret as the HMAC key. The reusable secret never travels with a request. The destination is fixed in private Script Properties. A caller cannot nominate a spreadsheet, URL, range or script function.

| Operation field | Meaning |
| --- | --- |
| `protocol` | Integer 1 |
| `device`, `epoch` | Random installation ID and active pairing generation |
| `operation`, `sequence` | Random request ID and strictly increasing positive safe integer within the generation |
| `type` | `test` for the bundled example only or `publish` for selected saved observations |
| `archive` | Validated version 1 structure described below |

Both a proof check before the script lock and a second check inside the lock precede any spreadsheet access. The authorized device and generation must match. There is no remote read, deletion, enrollment or command API. A successful response uses the same envelope with the distinct prefix `abm-receipt-v1\n`. Its signed body contains the operation fields except `archive`, plus `syncedAt` in Unix milliseconds. The client requires the expected Google ContentService response origin and path, HTTP 200, bounded JSON, valid receipt signature and exact operation, revision, type, device, protocol and epoch. A bounded error code is never an acknowledgement. A GET returns only a denial.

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

One opted-in publisher retains at most one pending payload in Tampermonkey storage, including that payload’s approved data. A normal completed collection, or **Sync now**, can submit it. A lost receipt causes a retry of exactly that operation. The latest identical revision returns the stored receipt. An older revision or a different body at that revision is rejected. A scope change drops old pending work and may skip a sequence number. Deliberate disconnection discards it. One catch-up batch may follow a successful replay if newer readings are waiting. Network failures back off from 5 seconds, quota failures from 60 seconds, up to 15 minutes. There is no polling. A 45-second request deadline aborts the local transport. An already accepted server operation can still finish.

The server keeps a sealed machine record in the managed `_ABM` tab and a generation watermark in Script Properties. The Sheets API commits the projection, machine state and receipt in one atomic batch. A lost response after commit is recoverable. Same-order observations must agree exactly. Lower observation order or a backward timestamp is rejected. No maximum-usage merge occurs. Absent cards and logins stay in place. The tracker retains the last reported amounts per distinct prior period, not a time series of every sync. Notes are separate. Managed cells are outputs only. Manually edited values cannot become issuer observations. A new publication rebuilds them from the sealed record. Damaged machine data stops the writer.

The supported size is at most 16 logins, 120 total cards, 80 per login, 300 catalog entries and 200 periods per card. JSON is also bounded by 1,000,000 characters per publication, 1,900,000 for the backing record, 8,500 rows per managed table and a 3,500,000-character batch ceiling. Whichever limit is reached first controls. Google execution, account and API quotas can impose smaller limits. Oversized writes stop without clearing good data. Use a smaller selection or start a separate fresh project after preserving the old tracker.

The server uses a dedicated private spreadsheet and a single writer. Hidden tabs are not a security boundary. A person who can edit the script or read its properties is trusted. A malicious browser extension or compromised owner account is outside these protections. Every owner must review the source and keep access private.
