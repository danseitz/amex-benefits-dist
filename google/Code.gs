// Amex Benefits Tracker · connector 2 · e10caa33db29ad6291fb304521996d140fee3cda
var Abm = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name3 in all)
      __defProp(target, name3, { get: all[name3], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // integrations/google-apps-script/endpoint.mjs
  var endpoint_exports = {};
  __export(endpoint_exports, {
    activate: () => activate,
    get: () => get,
    post: () => post,
    removeCloud: () => removeCloud,
    revoke: () => revoke
  });

  // src/benefits.mjs
  var creditTitle = (slug) => slug.replaceAll("-", " ").replace(/\b[a-z]/g, (c) => c.toUpperCase());
  var safeTitle = (s) => typeof s === "string" && s.length > 0 && s.length <= 140 && !/[<>\x00-\x1f\x7f\u2028-\u202e\u2066-\u2069]|https?:|www\.|[\w.-]+@[\w.-]+|[0-9a-f]{16}|[0-9a-f]{8}-[0-9a-f]{4}-/i.test(s) && !/\d{6}/.test(s.replace(/[\s.,-]/g, ""));
  var originalLabel = (b) => b.title ?? creditTitle(b.slug);
  function defaultLabel(b) {
    const name3 = originalLabel(b);
    const labeled = name3.match(/^\$\s*\d{1,3}(?:,?\d{3})?(?:\.\d{2})?\s+(?:[–:—-]\s*)?(\p{L}[^$%]*\bcredits?\.?)$/iu);
    if (labeled && !/^(?:off|back|per|for|on|when|after|with|in|each|toward|of|from)\b/i.test(labeled[1])) return labeled[1];
    return name3.replace(/^400\s+(?:[–:—-]\s*)?(?=Resy(?:®|™)?\s+(?:Statement\s+)?Credits?\.?$)/i, "");
  }
  function benefitName(b) {
    return b.cardAlias || b.loginAlias || defaultLabel(b);
  }

  // src/model.mjs
  var record = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  var actions = /* @__PURE__ */ new Map([
    ["MEMBERSHIP-INPUT-REQUIRED", "action_membership_number"],
    ["SELECT-LIST", "action_selection"],
    ["PARTNER-LINKING", "action_partner_link"],
    ["CLICK-AND-GO", "action_click"]
  ]);
  var states = [
    "unknown",
    "automatic",
    "informational",
    "enrolled",
    "locked_or_limited",
    "not_yet_available",
    "action_external_site",
    ...actions.values()
  ];
  var excessCredit = (t) => t.kind === "credit" && t.target > 0 && t.remaining > t.target;
  function validAmounts(t) {
    const { target, used, remaining } = t;
    return [target, used, remaining].every(Number.isSafeInteger) && target >= 0 && remaining >= 0 && (excessCredit(t) || used >= 0 && target === used + remaining);
  }
  var exact = (x, keys) => record(x) && Object.keys(x).length === keys.split(" ").length && keys.split(" ").every((k) => Object.hasOwn(x, k));

  // src/library.mjs
  var lifetime = 30 * 60 * 1e3;
  var plain = (s) => typeof s === "string" && !/[\x00-\x1f\x7f\u2028-\u202e\u2066-\u2069]/.test(s);
  var longNumber = (s) => /\d{6}/.test(s.replace(/[\s.-]/g, ""));
  var nickname = (s) => plain(s) && s.length <= 48 && !longNumber(s);
  var airline = (x) => typeof x === "string" && /^[\p{L}][\p{L}\p{M} .&'’()-]{1,59} \([A-Za-z0-9]{2,4}\)$/u.test(x);

  // src/archive.mjs
  var protocol = 1;
  var maxPayload = 1e6;
  var portableId = (s) => typeof s === "string" && /^p_[a-f0-9]{32}$/.test(s);
  var validTime = (t) => Number.isSafeInteger(t) && t > 0 && t < 3250368e7;
  var list = (a, n) => Array.isArray(a) && a.length <= n;
  var unique = (a) => new Set(a).size === a.length;
  var amount = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 999999999999;
  var name = (s) => nickname(s) && s === s.trim() && !/https?:|www\.|[\w.-]+@[\w.-]+|[0-9a-f]{16}|[0-9a-f]{8}-[0-9a-f]{4}-/i.test(s);
  var date = (s) => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
  function check(ok) {
    if (!ok) throw Error("INVALID_ARCHIVE");
  }
  function validateArchive(a) {
    if (a?.format !== "abm" || a.version !== 1) throw Error("VERSION");
    check(exact(a, "format version createdAt logins") && validTime(a.createdAt) && list(a.logins, 16) && a.logins.length);
    const owners = /* @__PURE__ */ new Map();
    const claim = (id, owner) => {
      check(portableId(id) && (!owners.has(id) || owner && owners.get(id) === owner));
      owners.set(id, owner);
    };
    let count = 0;
    for (const login of a.logins) {
      check(exact(login, "id cards preferences") && list(login.cards, 80) && login.cards.length);
      claim(login.id);
      const cards = /* @__PURE__ */ new Map(), joins = /* @__PURE__ */ new Map(), members = /* @__PURE__ */ new Map();
      for (const card of login.cards) {
        let period = function(t) {
          return refs.has(t.join) && date(t.start) && date(t.end) && t.start <= t.end;
        };
        check(++count <= 120 && exact(card, "id product lastFive type observation attempt"));
        claim(card.id);
        check((card.product === "" || safeTitle(card.product)) && typeof card.lastFive === "string" && /^(?:\d{5})?$/.test(card.lastFive) && ["business", "consumer", "unknown"].includes(card.type));
        const o = card.observation;
        check(exact(o, "id order observedAt observedDay benefits periods boundaries") && Number.isSafeInteger(o.order) && o.order > 0 && validTime(o.observedAt) && date(o.observedDay) && Math.abs(Date.parse(o.observedDay) - o.observedAt) < 2 * 864e5);
        claim(o.id);
        check(exact(card.attempt, "at status") && validTime(card.attempt.at) && (card.attempt.status === "accepted" ? card.attempt.at === o.observedAt : card.attempt.status === "failed" && card.attempt.at >= o.observedAt));
        check(list(o.benefits, 300) && list(o.periods, 200) && list(o.boundaries, 200));
        const ids = /* @__PURE__ */ new Set(), refs = /* @__PURE__ */ new Set();
        cards.set(card.id, ids);
        for (const b of o.benefits) {
          check(exact(b, "id join title role gap enrollment airline") && safeTitle(b.title) && ["credit", "other", "passive"].includes(b.role) && typeof b.gap === "boolean" && ["enrolled", "not_enrolled", "not_required", "unknown"].includes(b.enrollment) && (b.airline === null || b.airline === "Unconfirmed" || b.enrollment === "enrolled" && airline(b.airline) || b.enrollment === "not_enrolled" && b.airline === "No airline selected"));
          check(!ids.has(b.id) && (!joins.has(b.id) || b.join !== null && joins.get(b.id) === b.join));
          ids.add(b.id);
          joins.set(b.id, b.join);
          if (b.join) {
            if (!members.has(b.join)) members.set(b.join, /* @__PURE__ */ new Set());
            members.get(b.join).add(b.id);
          }
          claim(b.id, login.id + " benefit");
          if (b.join !== null) {
            claim(b.join, login.id + " join");
            refs.add(b.join);
          }
        }
        const periods = /* @__PURE__ */ new Set(), boundaries = /* @__PURE__ */ new Set();
        for (const t of o.periods) {
          check(exact(t, "join kind unit start end used target remaining offer") && period(t) && ["credit", "threshold", "visits"].includes(t.kind) && t.unit === (t.kind === "visits" ? "visits" : "USD cents") && validAmounts(t) && amount(t.target) && amount(Math.abs(t.used)) && amount(t.remaining) && (t.offer === null || t.kind === "threshold" && amount(t.offer) && t.offer > 0));
          const key2 = [t.join, t.kind, t.start, t.end].join("/");
          check(!periods.has(key2));
          periods.add(key2);
        }
        for (const t of o.boundaries) {
          check(exact(t, "join start end") && period(t) && !boundaries.has(t.join) && !o.periods.some((x) => x.kind === "credit" && x.join === t.join));
          boundaries.add(t.join);
        }
      }
      const p = login.preferences;
      check(exact(p, "nickname usage cardNames hiddenCards aliases visibility") && name(p.nickname) && (p.usage === null || p.usage === "full" || Number.isInteger(p.usage) && p.usage >= 0 && p.usage < 100));
      check(list(p.cardNames, 80) && p.cardNames.every((r) => exact(r, "card value") && cards.has(r.card) && name(r.value) && r.value) && unique(p.cardNames.map((r) => r.card)));
      check(list(p.hiddenCards, 80) && p.hiddenCards.every((k) => cards.has(k)) && unique(p.hiddenCards));
      for (const kind of ["aliases", "visibility"]) {
        const rows = p[kind];
        check(list(rows, 5e3) && rows.every((r) => exact(r, "card benefit value") && (r.card === null ? joins.has(r.benefit) : cards.get(r.card)?.has(r.benefit)) && (kind === "aliases" ? name(r.value) && r.value && (r.card !== null || members.get(joins.get(r.benefit))?.size === 1) : typeof r.value === "boolean")) && unique(rows.map((r) => [r.card, r.benefit].join("/"))));
      }
    }
    return a;
  }
  function portableName(p, card, b) {
    const find = (items, scope) => items.find((x) => x.card === scope && x.benefit === b.id)?.value;
    const cardAlias = find(p.aliases, card), loginAlias = find(p.aliases, null);
    return {
      name: benefitName({ ...b, cardAlias, loginAlias }),
      original: b.title,
      defaultName: defaultLabel(b),
      hidden: find(p.visibility, card) ?? find(p.visibility, null) ?? false
    };
  }
  function projectedCards(archive) {
    const result = [];
    for (const [index, l] of archive.logins.entries()) for (const card of l.cards) {
      let members = function(join, kind) {
        const group = benefits.filter((b) => b.join === join);
        if (kind !== "credit") return group;
        const credits = group.filter((b) => b.role === "credit");
        const other = group.filter((b) => b.role !== "passive");
        return credits.length ? credits : other.length ? other : group;
      }, item = function(group, t = null, kind = "benefit") {
        const strings = (key2) => [...new Set(group.map((x) => x[key2]).filter(Boolean))].join(" / ");
        const filtered = t && t.kind === "credit" && t.target > 0 && !excessCredit(t) && (p.usage === "full" ? t.remaining === 0 : p.usage !== null && t.used * 100 > t.target * p.usage);
        return {
          kind,
          t,
          name: strings("name"),
          original: strings("original"),
          airline: strings("airline"),
          enrollment: strings("enrollment"),
          needed: group.some((b) => b.enrollment === "not_enrolled"),
          hidden: group.every((b) => b.hidden),
          filtered: !!filtered
        };
      };
      const { observation: o } = card, p = l.preferences;
      const benefits = o.benefits.map((b) => ({ ...b, ...portableName(p, card.id, b) }));
      const rows = o.periods.map((t) => item(members(t.join, t.kind), t, t.kind));
      for (const t of o.boundaries) rows.push(item(members(t.join, "credit"), t, "credit"));
      for (const b of benefits) if (!rows.some((r) => r.t?.join === b.join && b.join !== null && (!b.gap || r.kind !== "visits"))) {
        rows.push(item([b], null, b.gap ? "credit" : "benefit"));
      }
      result.push({
        loginId: l.id,
        login: p.nickname || "Login " + String(index + 1).padStart(2, "0"),
        card,
        alias: p.cardNames.find((x) => x.card === card.id)?.value ?? "",
        hidden: p.hiddenCards.includes(card.id),
        rows
      });
    }
    return result;
  }

  // src/protocol.mjs
  var secretKey = (s) => typeof s === "string" && /^[a-f0-9]{64}$/.test(s);
  var sheetKey = (s) => typeof s === "string" && /^[a-zA-Z0-9_-]{25,100}$/.test(s);
  var stamp = (sheet, body) => "abm-publish-v1\n" + sheet + "\n" + body;
  var receipt = (sheet, body) => "abm-receipt-v1\n" + sheet + "\n" + body;
  var errors = ["AUTH", "VERSION", "INVALID_ARCHIVE", "BUSY", "SIZE", "SEQUENCE", "ORDER", "DAMAGED", "QUOTA", "SERVER", "CONFLICT", "LIMIT", "SCOPE"];
  function parseEnvelope(text, limit = maxPayload + 12e4) {
    if (typeof text !== "string" || text.length > limit) throw Error("SIZE");
    const e = JSON.parse(text);
    if (!exact(e, "body proof") || typeof e.body !== "string" || !secretKey(e.proof)) throw Error("AUTH");
    return e;
  }
  function validOwner(o) {
    return o?.protocol === protocol && sheetKey(o.sheet) && secretKey(o.secret) && portableId(o.device) && portableId(o.epoch);
  }
  function validRequest(r) {
    if (r?.protocol !== protocol) throw Error("VERSION");
    if (!exact(r, "protocol operation sequence device epoch type archive") || !portableId(r.device) || !portableId(r.epoch) || !portableId(r.operation) || !Number.isSafeInteger(r.sequence) || r.sequence < 1 || !["test", "publish"].includes(r.type)) throw Error("INVALID_ARCHIVE");
    if (r.type === "test" && JSON.stringify(r.archive) !== JSON.stringify(sampleArchive())) throw Error("INVALID_ARCHIVE");
    validateArchive(r.archive);
    return r;
  }
  function acknowledgement(r, syncedAt) {
    const { protocol: protocol2, operation, sequence, device, epoch, type } = r;
    return { protocol: protocol2, operation, sequence, device, epoch, type, syncedAt };
  }
  function acceptedAck(r, a) {
    if (!a || !validTime(a.syncedAt)) return false;
    const expected = acknowledgement(r, a.syncedAt);
    return exact(a, Object.keys(expected).join(" ")) && Object.entries(expected).every(([key2, v]) => a[key2] === v);
  }
  function sampleArchive() {
    const id = (n) => "p_" + String(n).padStart(32, "0");
    const at = Date.parse("2026-12-15T16:00:00Z");
    const benefits = [
      { id: id(4), join: id(5), title: "$400 Resy Credit", role: "credit", gap: false, enrollment: "enrolled", airline: null },
      { id: id(6), join: null, title: "Credit Equinox", role: "credit", gap: true, enrollment: "not_enrolled", airline: null }
    ];
    const periods = [{
      join: id(5),
      kind: "credit",
      unit: "USD cents",
      start: "2026-01-01",
      end: "2026-12-31",
      used: 18e3,
      target: 2e4,
      remaining: 2e3,
      offer: null
    }];
    const observation = { id: id(3), order: 1, observedAt: at, observedDay: "2026-12-15", benefits, periods, boundaries: [] };
    return { format: "abm", version: 1, createdAt: at, logins: [{
      id: id(1),
      cards: [{ id: id(2), product: "Sample Rewards", lastFive: "00001", type: "consumer", observation, attempt: { at, status: "accepted" } }],
      preferences: {
        nickname: "Example only",
        usage: null,
        cardNames: [],
        hiddenCards: [],
        visibility: [],
        aliases: [{ card: id(2), benefit: id(6), value: "Equinox Credit" }]
      }
    }] };
  }

  // src/device-protocol.mjs
  var wireLimit = 24e5;
  var maxDevices = 5;
  var lifetimeMs = 6e5;
  var message = (sheet, body) => "abt-devices-v2\n" + sheet + "\n" + body;
  var answer = (sheet, body) => "abt-result-v2\n" + sheet + "\n" + body;
  var inviteLabel = (sheet, id) => "abt-invite-v2\n" + sheet + "\n" + id;
  var deviceLabel = (sheet, d) => ["abt-device-v2", sheet, d.device, d.epoch, d.seed].join("\n");
  var projection = (logins) => "abt-sheet-v2\n" + JSON.stringify(logins);
  var codeLabel = "abt-compare-v2";
  var codeText = (mac2) => mac2.slice(0, 8).toUpperCase().replace(/^(....)/, "$1-");
  var deviceCode = (x) => typeof x === "string" && /^[0-9A-F]{4}-[0-9A-F]{4}$/.test(x);
  function partner(d) {
    return exact(d, "device epoch code") && portableId(d.device) && portableId(d.epoch) && deviceCode(d.code);
  }
  function ciphertext(x, max = 115e4) {
    return typeof x === "string" && x.length >= 40 && x.length <= max && x.length % 4 === 0 && !/[^a-zA-Z0-9+/=]/.test(x) && !x.slice(0, -2).includes("=");
  }
  var positive = (x) => Number.isSafeInteger(x) && x > 0;
  function check2(ok) {
    if (!ok) throw Error("INVALID_ARCHIVE");
  }
  function validAction(r) {
    if (r?.protocol !== 2) throw Error("VERSION");
    check2(exact(r, "protocol operation sequence device epoch type data") && portableId(r.operation) && positive(r.sequence) && portableId(r.device) && portableId(r.epoch));
    const d = r.data;
    switch (r.type) {
      case "start":
      case "devices":
      case "pull":
        check2(d === null);
        break;
      case "invite":
      case "cancel":
        check2(exact(d, "id") && portableId(d.id));
        break;
      case "claim":
        check2(exact(d, "id seed") && portableId(d.id) && secretKey(d.seed) && r.sequence === 1);
        break;
      case "approve":
        check2(exact(d, "id partner wrap") && portableId(d.id) && partner(d.partner) && ciphertext(d.wrap, 256));
        break;
      case "revoke":
        check2(partner(d));
        break;
      case "push":
        check2(exact(d, "revision archive pack") && positive(d.revision));
        if (d.archive === null) check2(d.pack === null);
        else {
          check2(ciphertext(d.pack));
          if (JSON.stringify(d.archive).length > maxPayload) throw Error("SIZE");
          validateArchive(d.archive);
        }
        break;
      default:
        throw Error("VERSION");
    }
    return r;
  }

  // integrations/google-apps-script/workbook.mjs
  var tabs = ["Summary", "Credits", "Cards", "History", "Example", "_ABM"];
  var time = (t) => new Date(t).toISOString().replace("T", " ").slice(0, 19);
  var enrollment = (s) => ({ enrolled: "Enrolled", not_enrolled: "Enrollment needed", not_required: "Automatic", unknown: "Status unavailable" })[s] ?? "Status varies";
  var formula = (expression) => ({ formulaValue: "=" + expression });
  var date2 = (d) => Math.floor(Date.parse(d) / 864e5) + 25569;
  var name2 = (c) => c.alias || c.card.product || "Card";
  var amount2 = (t, k) => t?.[k] == null ? "" : t.kind === "visits" ? t[k] : t[k] / 100;
  var ref = (c, t) => [c.card.id, t.join, t.kind, t.start, t.end].join("/");
  var header = ["Login", "Card", "Credit", "Enrollment", "Airline", "Start", "End", "Balance", "Used", "Allowance", "Left", "Last observed from Amex (UTC)", "Last synced (UTC)", "Product", "Last five", "Visibility", "Login #", "Tracker #", "Needs enrollment"];
  var history = ["Login", "Card", "Original benefit", "Kind", "Start", "End", "Used", "Limit", "Remaining", "Unit", "Last observed from Amex (UTC)", "Synced (UTC)", "Enrollment", "Airline", "Label", "Last five", "Credit offer USD", "Observation"];
  var isAmount = (r) => r.t?.used != null;
  function periodRows(state) {
    const rows = new Map(state.past);
    if (state.latest) for (const c of projectedCards(state.latest)) {
      const { card } = c;
      for (const r of c.rows) if (isAmount(r)) {
        const { t } = r;
        rows.set(ref(c, t), [
          c.login,
          name2(c),
          r.original,
          r.kind,
          date2(t.start),
          date2(t.end),
          amount2(t, "used"),
          amount2(t, "target"),
          amount2(t, "remaining"),
          t.kind === "visits" ? "Visits" : "USD",
          time(card.observation.observedAt),
          time(state.sync[card.id]),
          enrollment(r.enrollment),
          r.airline,
          r.name,
          card.lastFive,
          amount2(t, "offer"),
          card.observation.id
        ]);
      }
    }
    return rows;
  }
  function mergeLogin(old, next, now, sync) {
    const prior = new Map(old?.cards.map((x) => [x.id, x]));
    for (const card of next.cards) {
      const previous2 = prior.get(card.id);
      if (previous2) {
        const o = card.observation, p2 = previous2.observation;
        if (o.order < p2.order || o.observedAt < p2.observedAt || o.order === p2.order && JSON.stringify(o) !== JSON.stringify(p2) || o.order > p2.order && (o.id === p2.id || o.observedAt === p2.observedAt) || o.order === p2.order && card.attempt.at < previous2.attempt.at) throw Error("ORDER");
      }
      prior.delete(card.id);
      sync[card.id] = now;
    }
    if (!prior.size) return next;
    const p = next.preferences, previous = old.preferences;
    const retained = [...prior.values()];
    const missing = new Set(retained.flatMap((c) => c.observation.benefits.map((b) => b.id)));
    const present = new Set(next.cards.flatMap((c) => c.observation.benefits.map((b) => b.id)));
    const merge = (key2) => [...p[key2], ...previous[key2].filter((r) => r.card === null ? missing.has(r.benefit) && !present.has(r.benefit) : prior.has(r.card))];
    return { ...next, cards: [...next.cards, ...retained], preferences: {
      ...p,
      cardNames: merge("cardNames"),
      aliases: merge("aliases"),
      visibility: merge("visibility"),
      hiddenCards: [...p.hiddenCards, ...previous.hiddenCards.filter((id) => prior.has(id))]
    } };
  }
  function advance(previous, request, proof, now) {
    const same2 = previous?.ack?.epoch === request.epoch;
    const last = same2 ? previous.ack.sequence : 0;
    if (request.sequence <= last) {
      if (request.sequence === last && previous.proof === proof && acceptedAck(request, previous.ack)) return previous;
      throw Error("SEQUENCE");
    }
    const next = {
      protocol,
      ack: acknowledgement(request, now),
      proof,
      latest: previous?.latest ?? null,
      sync: { ...previous?.sync },
      past: previous?.past ?? []
    };
    if (request.type === "test") return next;
    if (!same2) throw Error("SEQUENCE");
    const rows = periodRows(next);
    const byId = new Map(next.latest?.logins.map((l) => [l.id, l]));
    for (const login of request.archive.logins) byId.set(login.id, mergeLogin(byId.get(login.id), login, now, next.sync));
    next.latest = validateArchive({ ...request.archive, logins: [...byId.values()] });
    for (const c of projectedCards(next.latest)) for (const r of c.rows) if (isAmount(r)) rows.delete(ref(c, r.t));
    next.past = [...rows];
    return next;
  }
  function exampleRows(archive) {
    return [
      ["Connection test only", "Card", "Benefit", "Enrollment", "Used USD", "Limit USD", "Left USD", "As of"],
      ...projectedCards(archive).flatMap((c) => c.rows.map((r) => [
        c.login,
        name2(c),
        r.name,
        enrollment(r.enrollment),
        amount2(r.t, "used"),
        amount2(r.t, "target"),
        amount2(r.t, "remaining"),
        c.card.observation.observedDay
      ]))
    ];
  }
  function workbook(state) {
    const a = state.latest;
    const credits = [header], cards = [["Login", "Nickname", "Product", "Last five", "Type", "Visibility", "Latest attempt", "Last attempt (UTC)", "Last observed from Amex (UTC)", "Last synced (UTC)"]];
    const summary = [["Login", "Cards", "Failed updates", "Reported", "Awaiting update", "Needs enrollment", "Visible remaining USD", "Coverage", "Last sync (UTC)", "Login #"]];
    const metrics = /* @__PURE__ */ new Map();
    const grouped = projectedCards(a);
    const n = Math.max(2, 1 + grouped.reduce((n2, c) => n2 + c.rows.filter((r) => r.kind === "credit").length, 0));
    for (const [i, login] of a.logins.entries()) {
      const rows = grouped.filter((c) => c.loginId === login.id);
      if (!rows.length) continue;
      const sync = Math.max(...rows.map((c) => state.sync[c.card.id]));
      const line = summary.length + 1;
      const range = (col) => "Credits!$" + col + "$2:$" + col + "$" + n;
      const visible = range("Q") + ",$J" + line + "," + range("P") + ',"Visible"';
      const selected = visible + "," + range("H") + ',"Reported"';
      summary.push([
        rows[0].login,
        rows.length,
        rows.filter((c) => c.card.attempt.status === "failed").length,
        formula("COUNTIFS(" + selected + ")"),
        formula("COUNTIFS(" + visible + "," + range("H") + ',"Awaiting update")'),
        formula("COUNTIFS(" + visible + "," + range("S") + ",1)"),
        formula("IF(D" + line + '=0,"Awaiting data",SUMIFS(' + range("K") + "," + selected + "))"),
        formula("D" + line + '&" of "&COUNTIFS(' + visible + ')&" visible rows"'),
        time(sync),
        i + 1
      ]);
      for (const c of rows) {
        const { card } = c, o = card.observation;
        const observed = time(o.observedAt), synced = time(state.sync[card.id]);
        cards.push([
          c.login,
          c.alias,
          card.product,
          card.lastFive,
          card.type,
          c.hidden ? "Hidden" : "Visible",
          card.attempt.status === "failed" ? "Update failed" : "Accepted",
          time(card.attempt.at),
          observed,
          synced
        ]);
        for (const r of c.rows) {
          if (r.kind !== "credit") continue;
          const { t } = r, line2 = credits.length + 1, has = isAmount(r);
          const metric = card.id + "/" + t?.join;
          if (has && !metrics.has(metric)) metrics.set(metric, metrics.size + 1);
          const amountCell = (k) => has ? formula("IF(H" + line2 + '="Reported",' + t[k] + '/100,"")') : "";
          const duplicate = "COUNTIFS($R$2:$R$" + n + ",R" + line2 + ",$F$2:$F$" + n + ',"<="&TODAY(),$G$2:$G$' + n + ',">="&TODAY())>1';
          const asOf = date2(o.observedDay);
          const status = !t ? "Amount not reported" : !has ? formula("IF(TODAY()>G" + line2 + ',"Awaiting update","Amount not reported")') : formula("IF(TODAY()<F" + line2 + ',"Not current",IF(OR(TODAY()>G' + line2 + "," + asOf + "<F" + line2 + ",TODAY()<" + asOf + '),"Awaiting update",IF(' + duplicate + ',"Amount unclear","Reported")))');
          const hidden = c.hidden ? "Card hidden" : r.hidden ? "Hidden" : r.filtered ? formula("IF(H" + line2 + '="Reported","Usage filter","Visible")') : "Visible";
          credits.push([
            c.login,
            name2(c),
            r.name,
            enrollment(r.enrollment),
            r.airline,
            t ? date2(t.start) : "",
            t ? date2(t.end) : "",
            status,
            amountCell("used"),
            amountCell("target"),
            amountCell("remaining"),
            observed,
            synced,
            card.product,
            card.lastFive,
            hidden,
            i + 1,
            has ? metrics.get(metric) : "",
            Number(r.needed)
          ]);
        }
      }
    }
    return { Summary: summary, Credits: credits, Cards: cards, History: [history, ...periodRows(state).values()] };
  }

  // integrations/google-apps-script/sheets.mjs
  var dollars = { type: "CURRENCY", pattern: '"$"#,##0.00' };
  var formats = { Summary: { currency: [6] }, Credits: { currency: [8, 9, 10], date: [5, 6] }, History: { date: [4, 5] }, Example: { currency: [4, 5, 6] } };
  var width = {
    Summary: [195, 76, 128, 106, 145, 155, 184, 175, 185],
    Credits: [150, 170, 245, 155, 185, 107, 107, 150, 98, 98, 101, 218, 180, 205, 85, 110],
    Cards: [160, 170, 235, 90, 100, 100, 136, 172, 220, 184],
    History: [148, 160, 220, 100, 115, 115, 100, 100, 110, 78, 214, 180, 155, 190, 215, 100, 135, 260],
    Example: [185, 150, 200, 175, 115, 115, 110, 132]
  };
  function cell(v) {
    if (v === "" || v == null) return {};
    if (typeof v === "string") return { userEnteredValue: { stringValue: v } };
    if (Number.isFinite(v)) return { userEnteredValue: { numberValue: v } };
    if (typeof v?.formulaValue === "string" && /^=/.test(v.formulaValue)) return { userEnteredValue: { formulaValue: v.formulaValue } };
    throw Error("INVALID_ARCHIVE");
  }
  var teal = { red: 0.06, green: 0.24, blue: 0.23 };
  var pale = { red: 0.93, green: 0.97, blue: 0.95 };
  var ink = { red: 0.08, green: 0.22, blue: 0.23 };
  var white = { red: 1, green: 1, blue: 1 };
  function writeTable(id, title, rows, old = 0) {
    const n = rows[0].length;
    const height = Math.max(rows.length, old, 2);
    if (height > 8500 || rows.some((row) => row.length !== n)) throw Error("SIZE");
    const all = { sheetId: id, startRowIndex: 0, startColumnIndex: 0, endRowIndex: height, endColumnIndex: n };
    const change = { updateCells: { range: all, rows: rows.map((row) => ({ values: row.map(cell) })), fields: "userEnteredValue" } };
    const filtered = title === "Credits" || title === "Cards";
    const actions2 = [];
    if (filtered) actions2.push({ clearBasicFilter: { sheetId: id } });
    if (height > Math.max(old, 1e3)) actions2.push({ updateSheetProperties: { properties: { sheetId: id, gridProperties: { rowCount: height } }, fields: "gridProperties.rowCount" } });
    actions2.push(change);
    if (filtered) actions2.push({ setBasicFilter: { filter: { range: { ...all, endRowIndex: Math.max(2, rows.length) } } } });
    return actions2;
  }
  function style(sheetId, title) {
    function fmt(range, userEnteredFormat) {
      return { repeatCell: { range: { sheetId, ...range }, cell: { userEnteredFormat }, fields: "userEnteredFormat." + Object.keys(userEnteredFormat).join(",userEnteredFormat.") } };
    }
    const actions2 = [
      fmt({ endRowIndex: 1 }, { backgroundColor: teal, textFormat: { bold: true, foregroundColor: white }, verticalAlignment: "MIDDLE" }),
      { updateDimensionProperties: { range: { sheetId, dimension: "ROWS", startIndex: 0, endIndex: 1 }, properties: { pixelSize: 38 }, fields: "pixelSize" } }
    ];
    const sizes = width[title] ?? [];
    for (const [i, w] of sizes.entries()) actions2.push({ updateDimensionProperties: {
      range: { sheetId, dimension: "COLUMNS", startIndex: i, endIndex: i + 1 },
      properties: { pixelSize: w },
      fields: "pixelSize"
    } });
    if (["Credits", "Summary"].includes(title)) actions2.push({ updateDimensionProperties: {
      range: { sheetId, dimension: "COLUMNS", startIndex: sizes.length, endIndex: title === "Credits" ? 19 : 10 },
      properties: { hiddenByUser: true },
      fields: "hiddenByUser"
    } });
    for (const [key2, cols] of Object.entries(formats[title] ?? {})) for (const i of cols) {
      const format = key2 === "date" ? { numberFormat: { type: "DATE", pattern: "mmm d, yyyy" } } : { numberFormat: dollars, ...i === 6 || i === 10 ? { backgroundColor: pale, textFormat: { foregroundColor: ink, bold: true } } : {} };
      actions2.push(fmt({ startRowIndex: 1, startColumnIndex: i, endColumnIndex: i + 1 }, format));
    }
    return actions2;
  }
  function metadata(id) {
    return Sheets.Spreadsheets.get(id, { fields: "sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)))" }).sheets.map((x) => x.properties);
  }
  function send(id, requests) {
    if (JSON.stringify(requests).length > 35e5) throw Error("SIZE");
    Sheets.Spreadsheets.batchUpdate({ requests }, id);
  }
  function initialize(id) {
    const existing = metadata(id);
    if (existing.some((s) => tabs.includes(s.title))) throw Error("Choose a fresh spreadsheet with no managed tabs");
    const ids = {}, requests = [{ updateSpreadsheetProperties: { properties: { autoRecalc: "HOUR" }, fields: "autoRecalc" } }];
    let index = 0;
    for (const title of [...tabs, "Notes"]) {
      if (title === "Notes" && existing.some((s) => s.title === title)) continue;
      const sheetId = 1 + Math.max(0, ...existing.map((s) => s.sheetId).filter((n) => n < 1e6), ...Object.values(ids));
      if (existing.some((s) => s.sheetId === sheetId)) throw Error("SHEET_ID");
      if (title !== "Notes") ids[title] = sheetId;
      const hidden = title === "_ABM";
      requests.push({ addSheet: { properties: {
        sheetId,
        title,
        index: index++,
        hidden,
        gridProperties: { rowCount: 1e3, columnCount: 26, frozenRowCount: hidden ? 0 : 1 }
      } } });
      if (hidden) continue;
      if (title === "Notes") requests.push(...writeTable(sheetId, title, [["Personal notes", "Card or credit", "Date"]]));
      else requests.push(...writeTable(sheetId, title, [[title === "Summary" ? "Waiting for first sync" : title]]), ...style(sheetId, title));
    }
    send(id, requests);
    return ids;
  }
  function checkTabs(owner) {
    const sheets = metadata(owner.sheet);
    const result = {};
    for (const title of tabs) {
      const s = sheets.find((s2) => s2.sheetId === owner.ids[title] && s2.title === title);
      if (!s || s.gridProperties.columnCount < 26) throw Error("DAMAGED");
      result[title] = s.gridProperties.rowCount;
    }
    return result;
  }
  function erase(owner) {
    checkTabs(owner);
    send(owner.sheet, tabs.map((title) => ({ deleteSheet: { sheetId: owner.ids[title] } })));
  }
  function commit(owner, rows, state, test, seal) {
    const data = JSON.stringify(state);
    if (data.length > 19e5) throw Error("SIZE");
    const parts = [[seal(data)]];
    for (let i = 0; i < data.length; ) {
      let end = Math.min(data.length, i + 39e3);
      if (end < data.length && /[\ud800-\udbff]/.test(data[end - 1])) end--;
      parts.push([data.slice(i, end)]);
      i = end;
    }
    const tables = test ? { Example: exampleRows(test) } : workbook(state);
    tables._ABM = parts;
    const requests = Object.entries(tables).flatMap(([title, table]) => writeTable(owner.ids[title], title, table, rows[title]));
    send(owner.sheet, requests);
  }
  function recover(owner, seal) {
    const rows = Sheets.Spreadsheets.Values.get(owner.sheet, "'_ABM'!A1:A55", { valueRenderOption: "FORMULA" }).values ?? [];
    if (!rows.length && !owner.high) return null;
    const data = rows.slice(1).map((r) => r[0]).join("");
    if (!data || seal(data) !== rows[0]?.[0]) throw Error("DAMAGED");
    const state = JSON.parse(data);
    if (owner.high && (state.ack.epoch !== owner.epoch || state.ack.sequence < owner.high)) throw Error("DAMAGED");
    return state;
  }

  // integrations/google-apps-script/devices.mjs
  var member = ({ device, epoch, code }) => ({ device, epoch, code });
  var same = (a, b) => a?.device === b.device && a?.epoch === b.epoch;
  var matches = (a, b) => same(a, b) && a.code === b.code;
  function directory(team) {
    const i = team.invite;
    const candidate = i?.candidate;
    return { devices: team.devices.map(member), invite: i ? {
      id: i.id,
      expires: i.expires,
      candidate: candidate ? { partner: member(candidate), seed: candidate.seed } : null
    } : null };
  }
  function authorize(o, e, r, mac2, verify2, now) {
    if (!o?.active || !validOwner({ ...o, protocol }) || ![protocol, 2].includes(o.protocol)) throw Error("AUTH");
    const team = o.team;
    const owner = same(o, r);
    let secret;
    if (owner) secret = o.secret;
    else if (r.type === "claim") {
      const i = team?.invite;
      if (!i || r.data?.id !== i.id || i.expires <= now || i.candidate || r.device === o.device || team.devices.some((d) => d.device === r.device)) throw Error("AUTH");
      secret = mac2(o.secret, inviteLabel(o.sheet, i.id));
    } else {
      if (!["pull", "push"].includes(r.type)) throw Error("AUTH");
      secret = team?.devices.find((x) => same(x, r))?.secret;
    }
    if (!secret || owner && r.type === "claim" || !team && r.type !== "start") throw Error("AUTH");
    verify2(mac2(secret, (r.type === "start" ? stamp : message)(o.sheet, e.body)), e.proof);
    return secret;
  }
  function exchange(o, r, peer, mac2, save2, now) {
    const seal = (text) => mac2(o.seal, "abm-state-v1\n" + o.sheet + "\n" + text);
    const rows = checkTabs(o);
    const before = recover(o, seal);
    if (!before?.latest || before.ack.epoch !== o.epoch) throw Error("SEQUENCE");
    const revision = before.ack.sequence;
    const scope = before.sharing;
    if (r.type === "pull") {
      if (revision > o.high) {
        o.high = revision;
        save2(o);
      }
      const logins2 = scope?.ids.map((id) => before.latest.logins.find((l) => l.id === id));
      const check3 = scope?.pack ? mac2(peer?.secret ?? o.secret, projection(logins2)) : null;
      return { revision, pack: scope?.pack ?? null, wrap: peer?.wrap ?? null, check: check3 };
    }
    const { archive, pack } = r.data;
    if (r.data.revision !== revision) throw Error("CONFLICT");
    const logins = archive?.logins ?? [];
    const ids = logins.map((l) => l.id);
    if (peer && (!ids.length || !scope || ids.length !== scope.ids.length || ids.some((id) => !scope.ids.includes(id)))) throw Error("SCOPE");
    for (const login of logins) {
      const old = before.latest.logins.find((l) => l.id === login.id);
      if (old?.cards.some((c) => !login.cards.some((x) => x.id === c.id))) throw Error("ORDER");
    }
    const next = advance(before, {
      protocol,
      epoch: o.epoch,
      device: o.device,
      sequence: revision + 1,
      operation: r.operation,
      type: archive ? "publish" : "test",
      archive
    }, seal(r.operation), now);
    next.sharing = { ids, pack };
    commit(o, rows, next, null, seal);
    o.high = revision + 1;
    save2(o);
    return { revision: o.high };
  }
  function operate(o, r, secret, mac2, save2, now) {
    validAction(r);
    if (r.type === "start" && !o.team) {
      if (!o.high) throw Error("SEQUENCE");
      o.team = { sequence: 0, devices: [], invite: null };
      o.protocol = 2;
    }
    const team = o.team, i = team.invite;
    const peer = team.devices.find((d2) => same(d2, r));
    const actor = peer ?? team;
    if (i && i.expires <= now) team.invite = null;
    let result;
    const d = r.data;
    if (r.type === "claim") {
      const { device: device2, epoch: epoch2 } = r;
      const seed = d.seed;
      const key2 = mac2(secret, deviceLabel(o.sheet, { device: device2, epoch: epoch2, seed }));
      const code = codeText(mac2(key2, codeLabel));
      if (team.devices.some((x) => x.code === code)) throw Error("AUTH");
      i.candidate = { device: device2, epoch: epoch2, code, seed, secret: key2 };
      save2(o);
      result = { code, expires: i.expires };
      secret = key2;
    } else {
      if (r.sequence <= actor.sequence) throw Error("SEQUENCE");
      actor.sequence = r.sequence;
      if (r.type === "invite") {
        if (team.devices.length >= maxDevices) throw Error("LIMIT");
        team.invite = { id: d.id, expires: now + lifetimeMs, candidate: null };
      } else if (r.type === "cancel") {
        if (team.invite && d.id !== team.invite.id) throw Error("CONFLICT");
        team.invite = null;
      } else if (r.type === "approve") {
        const candidate = team.invite?.candidate;
        if (!candidate || i.id !== d.id || !matches(candidate, d.partner) || team.devices.length >= maxDevices) throw Error("AUTH");
        team.devices.push({ ...d.partner, secret: candidate.secret, wrap: d.wrap, sequence: 1 });
        team.invite = null;
      } else if (r.type === "revoke") {
        if (!team.devices.some((x) => matches(x, d))) throw Error("CONFLICT");
        team.devices = team.devices.filter((x) => !matches(x, d));
      }
      save2(o);
      result = ["pull", "push"].includes(r.type) ? exchange(o, r, peer, mac2, save2, now) : directory(team);
    }
    const { protocol: version, operation, device, epoch, sequence, type } = r;
    const body = JSON.stringify({ protocol: version, operation, device, epoch, sequence, type, at: now, result });
    return { body, proof: mac2(secret, answer(o.sheet, body)) };
  }

  // integrations/google-apps-script/endpoint.mjs
  var key = "ABM_OWNER";
  var properties = () => PropertiesService.getScriptProperties();
  var read = () => JSON.parse(properties().getProperty(key) || "null");
  function save(owner) {
    const value = JSON.stringify(owner);
    if (value.length > 8800) throw Error("SIZE");
    properties().setProperty(key, value);
    if (properties().getProperty(key) !== value) throw Error("SERVER");
  }
  function locked(fn) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(8e3)) throw Error("BUSY");
    try {
      return fn();
    } finally {
      lock.releaseLock();
    }
  }
  function mac(secret, text) {
    return Utilities.computeHmacSha256Signature(text, secret, Utilities.Charset.UTF_8).map((x) => (x & 255).toString(16).padStart(2, "0")).join("");
  }
  function authenticate(o, e) {
    if (!o?.active || !validOwner(o)) throw Error("AUTH");
    const want = mac(o.secret, stamp(o.sheet, e.body));
    verify(want, e.proof);
  }
  function verify(want, proof) {
    let mismatch = 0;
    for (let i = 0; i < want.length; i++) mismatch |= want.charCodeAt(i) ^ proof.charCodeAt(i);
    if (mismatch) throw Error("AUTH");
  }
  function json(data) {
    return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
  }
  function post(event) {
    try {
      if (event?.queryString || event?.postData?.type?.split(";")[0] !== "application/json") throw Error("AUTH");
      const e = parseEnvelope(event.postData.contents, wireLimit);
      let request;
      try {
        request = JSON.parse(e.body);
      } catch {
        throw Error("AUTH");
      }
      if (request?.protocol === 2) {
        authorize(read(), e, request, mac, verify, Date.now());
        return locked(() => {
          const owner = read(), now = Date.now();
          const secret = authorize(owner, e, request, mac, verify, now);
          return json(operate(owner, request, secret, mac, save, now));
        });
      }
      if (event.postData.contents.length > maxPayload + 12e4) throw Error("SIZE");
      if (e.body.length > maxPayload) throw Error("SIZE");
      authenticate(read(), e);
      const r = validRequest(request);
      return locked(() => {
        const owner = read();
        authenticate(owner, e);
        if (owner.device !== r.device || owner.epoch !== r.epoch) throw Error("AUTH");
        const seal = (text) => mac(owner.seal, "abm-state-v1\n" + owner.sheet + "\n" + text);
        const rows = checkTabs(owner);
        const before = recover(owner, seal);
        const after = advance(before, r, seal(e.body), Date.now());
        if (after !== before) commit(owner, rows, after, r.type === "test" ? r.archive : null, seal);
        if (owner.high !== r.sequence) save({ ...owner, high: r.sequence });
        const body = JSON.stringify(after.ack);
        return json({ body, proof: mac(owner.secret, receipt(owner.sheet, body)) });
      });
    } catch (err) {
      const why = err?.message;
      const error = errors.includes(why) ? why : /quota|rate.limit|too many times|429/i.test(why) ? "QUOTA" : "SERVER";
      return json({ error });
    }
  }
  function get() {
    return json({ error: "AUTH" });
  }
  function activate() {
    return locked(() => {
      const pending = properties().getProperty("ABM_SETUP");
      if (!pending) throw Error("Set ABM_SETUP in Script Properties first");
      let p;
      try {
        p = JSON.parse(pending);
      } catch {
        throw Error("Invalid ABM_SETUP");
      }
      if (!exact(p, "protocol sheet secret device epoch seal") || !validOwner(p) || !secretKey(p.seal) || p.seal === p.secret || p.protocol !== protocol) throw Error("Invalid ABM_SETUP");
      const old = read();
      if (old && (old.active || old.deleted || old.device !== p.device || old.sheet !== p.sheet || old.epochs.includes(p.epoch) || old.epochs.length >= 32)) throw Error("Existing publisher or workspace mismatch");
      if (old) checkTabs(old);
      const ids = old ? old.ids : initialize(p.sheet);
      save({ ...p, ids, active: true, seal: old?.seal ?? p.seal, high: 0, epochs: [...old?.epochs ?? [], p.epoch] });
      properties().deleteProperty("ABM_SETUP");
      properties().deleteProperty("ABM_CONFIRM_DELETE");
    });
  }
  function stop() {
    const o = read();
    if (!o) throw Error("No publisher configured");
    const disabled = { ...o, secret: null, active: false, team: null };
    save(disabled);
    properties().deleteProperty("ABM_SETUP");
    return disabled;
  }
  function revoke() {
    locked(stop);
  }
  function removeCloud() {
    locked(() => {
      if (properties().getProperty("ABM_CONFIRM_DELETE") !== "DELETE MANAGED TABS") throw Error("Confirm managed tab deletion first");
      const disabled = stop();
      save({ ...disabled, deleted: true });
      erase(disabled);
      properties().deleteProperty("ABM_CONFIRM_DELETE");
    });
  }
  return __toCommonJS(endpoint_exports);
})();

function doPost(e) { return Abm.post(e) }
function doGet() { return Abm.get() }
function activatePublisher() { Abm.activate() }
function revokePublisher() { Abm.revoke() }
function deleteTrackerData() { Abm.removeCloud() }
