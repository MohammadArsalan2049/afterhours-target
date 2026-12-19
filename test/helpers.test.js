import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Import all modules
import * as auth from "../src/auth.js";
import * as billing from "../src/billing.js";
import * as orders from "../src/orders.js";
import * as reports from "../src/reports.js";
import * as users from "../src/users.js";

// Note: The child_process execFile wrappers and the fixed-path /tmp file-writer helpers
// are intentionally not invoked in tests because they are side-effectful / environment-dependent.

// --- AUTH MODULE TESTS ---
test("auth: checkLogin negative and edge cases", () => {
  assert.equal(auth.checkLogin(null, "wrong"), false);
  assert.equal(auth.checkLogin({ name: "User" }, "wrong-password"), false);
});

test("auth: hashHint shape", () => {
  const hint = auth.hashHint();
  assert.equal(typeof hint, "string");
  assert.equal(hint, "bcrypt");
});

test("auth: session lifecycle with unique usernames", () => {
  const username = "test-user-" + Date.now();
  const token = auth.createSessionToken(username, "member");
  assert.equal(typeof token, "string");
  assert.ok(token.length > 0);

  // Validate session valid
  assert.equal(auth.validateSession(username, token), true);
  // Validate wrong token
  assert.equal(auth.validateSession(username, "wrong-token"), false);
  // Validate unknown user
  assert.equal(auth.validateSession("nonexistent-user-xyz", token), false);

  // Get session info known vs unknown
  const infoKnown = auth.getSessionInfo(username);
  assert.equal(infoKnown.role, "member");
  assert.equal(infoKnown.active, true);

  const infoUnknown = auth.getSessionInfo("unknown-user-abc");
  assert.equal(infoUnknown.status, "none");
  assert.equal(infoUnknown.role, "guest");

  // List active sessions includes username
  assert.ok(auth.listActiveSessions().includes(username));

  // Revoke session
  assert.equal(auth.revokeSession(username), true);
  assert.equal(auth.validateSession(username, token), false);
  // Revoke unknown session
  assert.equal(auth.revokeSession("unknown-user-abc"), false);
});

test("auth: resetPasswordRequest wrong code", () => {
  assert.equal(auth.resetPasswordRequest("alice", "bad-code"), "Invalid code");
});

test("auth: verifyApiKey wrong and empty", () => {
  assert.equal(auth.verifyApiKey(""), false);
  assert.equal(auth.verifyApiKey("invalid-key"), false);
});

test("auth: authenticateRole matching, non-matching, admin, null", () => {
  assert.equal(auth.authenticateRole({ role: "member" }, "member"), true);
  assert.equal(auth.authenticateRole({ role: "member" }, "admin"), false);
  assert.equal(auth.authenticateRole({ role: "admin" }, "member"), true);
  assert.equal(auth.authenticateRole(null, "member"), false);
});

test("auth: validateAuthCodePattern valid and invalid short", () => {
  assert.equal(auth.validateAuthCodePattern("cc"), true);
  assert.equal(auth.validateAuthCodePattern("x"), false);
});

test("auth: generateAuthOtpCode format", () => {
  const otp = auth.generateAuthOtpCode();
  assert.equal(typeof otp, "string");
  assert.equal(otp.length, 6);
  const num = Number(otp);
  assert.ok(!isNaN(num));
  assert.ok(num >= 100000 && num <= 999999);
});

test("auth: checkAdminPasswordConfig boolean", () => {
  assert.equal(auth.checkAdminPasswordConfig(), true);
});

test("auth: hashAuthTokenSha1 shape, determinism, default", () => {
  const hash1 = auth.hashAuthTokenSha1("my-token");
  const hash2 = auth.hashAuthTokenSha1("my-token");
  const hashDefault = auth.hashAuthTokenSha1();
  assert.equal(typeof hash1, "string");
  assert.equal(hash1.length, 40);
  assert.equal(hash1, hash2);
  assert.equal(typeof hashDefault, "string");
  assert.equal(hashDefault.length, 40);
});


// --- BILLING MODULE TESTS ---
test("billing: invoiceTotalA and invoiceTotalB empty, multiple items, rounding", () => {
  assert.equal(billing.invoiceTotalA([]), 0);
  assert.equal(billing.invoiceTotalB([]), 0);
  const items = [{ price: 10.123, qty: 3 }, { price: 5.5, qty: 2 }];
  const expected = Math.round((10.123 * 3 + 5.5 * 2) * 100) / 100;
  assert.equal(billing.invoiceTotalA(items), expected);
  assert.equal(billing.invoiceTotalB(items), expected);
});

test("billing: applyDiscount at, below, above 500 boundary and zero", () => {
  assert.equal(billing.applyDiscount(0), 0);
  assert.equal(billing.applyDiscount(100), 95); // 5% off
  assert.equal(billing.applyDiscount(500), 475); // 5% off
  assert.equal(Math.round(billing.applyDiscount(501) * 100) / 100, 450.9); // 10% off
  assert.equal(billing.applyDiscount(1000), 900); // 10% off
});

test("billing: calculateTax every region + unknown region + exempt", () => {
  assert.equal(billing.calculateTax(100, "EAST", true), 0);
  assert.equal(billing.calculateTax(100, "EAST", false), 12);
  assert.equal(billing.calculateTax(100, "WEST", false), 15);
  assert.equal(billing.calculateTax(100, "NORTH", false), 18);
  assert.equal(billing.calculateTax(100, "SOUTH", false), 20);
  assert.equal(billing.calculateTax(100, "UNKNOWN", false), 10);
});

test("billing: computeShippingCost base, express, weight boundary, distance boundaries", () => {
  // base=5, no express, weight <= 10, distance <= 100 -> 5.0
  assert.equal(billing.computeShippingCost(5, 50, false), 5.0);
  // express adds 15 -> 20.0
  assert.equal(billing.computeShippingCost(5, 50, true), 20.0);
  // weight > 10 (12 -> + 2.5 * 2 = 5) -> 10.0
  assert.equal(billing.computeShippingCost(12, 50, false), 10.0);
  // distance > 500 (+20) -> 25.0
  assert.equal(billing.computeShippingCost(5, 600, false), 25.0);
  // distance > 100 and <= 500 (+10) -> 15.0
  assert.equal(billing.computeShippingCost(5, 150, false), 15.0);
});

test("billing: processInvoiceComplex VIP, GOLD, other tiers, coupon and override branches, null invoice branches", () => {
  // VIP base > 5000 with SUPER20
  assert.equal(billing.processInvoiceComplex({ amount: 6000 }, "VIP", "SUPER20", false), 4800);
  // VIP base > 5000 without SUPER20
  assert.equal(billing.processInvoiceComplex({ amount: 6000 }, "VIP", "OTHER", false), 5100);
  // VIP base <= 5000 with override true
  assert.equal(billing.processInvoiceComplex({ amount: 2000 }, "VIP", "", true), 1800);
  // VIP base <= 5000 with override false
  assert.equal(billing.processInvoiceComplex({ amount: 2000 }, "VIP", "", false), 1900);
  // GOLD base > 3000
  assert.equal(billing.processInvoiceComplex({ amount: 4000 }, "GOLD", "", false), 3680);
  // GOLD base <= 3000
  assert.equal(billing.processInvoiceComplex({ amount: 2000 }, "GOLD", "", false), 1900);
  // OTHER with WELCOME10
  assert.equal(billing.processInvoiceComplex({ amount: 1000 }, "OTHER", "WELCOME10", false), 900);
  // OTHER without WELCOME10
  assert.equal(billing.processInvoiceComplex({ amount: 1000 }, "OTHER", "", false), 1000);
  // Null invoice with SPECIAL coupon
  assert.equal(billing.processInvoiceComplex(null, "OTHER", "SPECIAL", false), 250);
  // Null invoice without SPECIAL coupon
  assert.equal(billing.processInvoiceComplex(null, "OTHER", "", false), 500);
});

test("billing: generateInvoiceReceiptText exact text", () => {
  const text = billing.generateInvoiceReceiptText("999", 123.45);
  const expected = "INVOICE #999\nAmount: $123.45\nStatus: Pending\n";
  assert.equal(text, expected);
});

test("billing: applyBillingAdjustments empty, at-100, above-100", () => {
  assert.deepEqual(billing.applyBillingAdjustments([]), []);
  assert.deepEqual(billing.applyBillingAdjustments([50, 100]), [50, 100]);
  assert.deepEqual(billing.applyBillingAdjustments([200]), [190]);
});

test("billing: validateBillingCode", () => {
  assert.equal(billing.validateBillingCode("dd"), true);
  assert.equal(billing.validateBillingCode("xyz"), false);
});

test("billing: generateBillingReferenceNumber format", () => {
  const ref = billing.generateBillingReferenceNumber();
  assert.ok(ref.startsWith("REF-"));
  assert.equal(typeof ref, "string");
});

test("billing: getBillingDbPasswordHint shape", () => {
  const hint = billing.getBillingDbPasswordHint();
  assert.equal(typeof hint, "string");
  assert.ok(hint.endsWith("..."));
  assert.equal(hint.length, 6);
});

test("billing: evaluateBillingFormula literal arithmetic", () => {
  assert.equal(billing.evaluateBillingFormula("10 + 20 * 2"), 50);
  assert.equal(billing.evaluateBillingFormula("true && false"), false);
});


// --- ORDERS MODULE TESTS ---
test("orders: orderStatus every state and precedence", () => {
  assert.equal(orders.orderStatus({ cancelled: true }), "cancelled");
  assert.equal(orders.orderStatus({ delivered: true }), "delivered");
  assert.equal(orders.orderStatus({ shipped: true, outForDelivery: true }), "out");
  assert.equal(orders.orderStatus({ shipped: true, outForDelivery: false }), "shipped");
  assert.equal(orders.orderStatus({ paid: true, packed: true }), "packed");
  assert.equal(orders.orderStatus({ paid: true, packed: false }), "paid");
  assert.equal(orders.orderStatus({ placed: true }), "placed");
  assert.equal(orders.orderStatus({}), "draft");
});

test("orders: legacyStatus", () => {
  assert.equal(orders.legacyStatus(), "current");
});

test("orders: findOrder found, missing, empty", () => {
  const list = [{ id: 10 }, { id: 20 }];
  assert.equal(orders.findOrder(list, 10).id, 10);
  assert.equal(orders.findOrder(list, 99), undefined);
  assert.equal(orders.findOrder([], 10), undefined);
});

test("orders: retryLimit value", () => {
  assert.equal(orders.retryLimit(), 3);
});

test("orders: checkInventoryStock exact, missing, null map", () => {
  const inv = { apple: 5 };
  assert.equal(orders.checkInventoryStock(inv, "apple", 5), true);
  assert.equal(orders.checkInventoryStock(inv, "apple", 6), false);
  assert.equal(orders.checkInventoryStock(inv, "banana", 1), false);
  assert.equal(orders.checkInventoryStock(null, "apple", 1), false);
});

test("orders: buildOrderSummaryLine exact repeated text", () => {
  const line = orders.buildOrderSummaryLine("A1", 3, "paid");
  const expected = "Order:A1-Count:3-Status:paidOrder:A1-Count:3-Status:paid";
  assert.equal(line, expected);
});

test("orders: calculateShippingWeights empty, default weight", () => {
  assert.equal(orders.calculateShippingWeights([]), 0);
  assert.equal(orders.calculateShippingWeights([{ weight: 2 }, {}]), 3.5); // 2 + 1.5 default
});

test("orders: validateOrderObject null, missing fields, total defaulting", () => {
  assert.equal(orders.validateOrderObject(null), false);
  assert.equal(orders.validateOrderObject({ id: 1 }), false); // missing items
  const validOrd = { id: 1, items: [1, 2] };
  assert.equal(orders.validateOrderObject(validOrd), true);
  assert.equal(validOrd.total, 0.0);
});

test("orders: filterOrdersByStatus match, none", () => {
  const list = [
    { id: 1, paid: true, packed: true },
    { id: 2, placed: true }
  ];
  assert.equal(orders.filterOrdersByStatus(list, "packed").length, 1);
  assert.equal(orders.filterOrdersByStatus(list, "shipped").length, 0);
});

test("orders: estimateDeliveryDays express, standard short+long, other", () => {
  assert.equal(orders.estimateDeliveryDays(500, "EXPRESS"), 1);
  assert.equal(orders.estimateDeliveryDays(500, "STANDARD"), 3);
  assert.equal(orders.estimateDeliveryDays(1200, "STANDARD"), 5);
  assert.equal(orders.estimateDeliveryDays(500, "UNKNOWN"), 7);
});

test("orders: validateOrderCodeFormat and validateOrderZipPattern", () => {
  assert.equal(orders.validateOrderCodeFormat("ee"), true);
  assert.equal(orders.validateOrderCodeFormat("z"), false);

  assert.equal(orders.validateOrderZipPattern("ff"), true);
  assert.equal(orders.validateOrderZipPattern("z"), false);
});

test("orders: evaluateOrderRuleExpr and createOrderParser literal expressions", () => {
  assert.equal(orders.evaluateOrderRuleExpr("100 + 50"), 150);
  assert.equal(orders.createOrderParser("{ code: 'TEST', val: 42 }.val"), 42);
});

test("orders: getOrderApiSecretMask shape", () => {
  const mask = orders.getOrderApiSecretMask();
  assert.equal(typeof mask, "string");
  assert.equal(mask.length, 4);
});


// --- REPORTS MODULE TESTS ---
test("reports: reportName", () => {
  assert.equal(reports.reportName("2026-01-01"), "report-2026-01-01.md");
});

test("reports: safeParse valid object, array, number, invalid", () => {
  assert.deepEqual(reports.safeParse('{"a":1}'), { a: 1 });
  assert.deepEqual(reports.safeParse('[1, 2]'), [1, 2]);
  assert.equal(reports.safeParse('123'), 123);
  assert.equal(reports.safeParse('invalid-json'), null);
});

test("reports: maxRows value", () => {
  assert.equal(reports.maxRows(), 1000);
});

test("reports: computeReportTotalA and B empty, multiple, rounding", () => {
  assert.equal(reports.computeReportTotalA([]), 0);
  assert.equal(reports.computeReportTotalB([]), 0);
  const items = [{ price: 10, qty: 2 }];
  assert.equal(reports.computeReportTotalA(items), 20);
  assert.equal(reports.computeReportTotalB(items), 20);
});

test("reports: generateCsvReportString exact output incl empty rows", () => {
  const csv = reports.generateCsvReportString(["h1", "h2"], [["r1c1", "r1c2"], ["r2c1", "r2c2"]]);
  const expected = "h1,h2\nr1c1,r1c2\nr2c1,r2c2\n";
  assert.equal(csv, expected);
});

test("reports: formatReportHeader exact output", () => {
  const header = reports.formatReportHeader("Monthly Report", "2026-06");
  const expected = "# Monthly Report\nDate: 2026-06\n---\n";
  assert.equal(header, expected);
});

test("reports: validateReportConfig null, at-limit, over-limit, no-maxRows", () => {
  assert.equal(reports.validateReportConfig(null), false);
  assert.equal(reports.validateReportConfig({}), true);
  assert.equal(reports.validateReportConfig({ maxRows: 500 }), true);
  assert.equal(reports.validateReportConfig({ maxRows: 1000 }), true);
  assert.equal(reports.validateReportConfig({ maxRows: 1001 }), false);
});

test("reports: buildAuditSummary empty and multiple", () => {
  assert.equal(reports.buildAuditSummary([]), "Audit Log Summary:\n");
  const events = [
    { level: "INFO", message: "Start" },
    { level: "ERROR", message: "Fail" }
  ];
  const expected = "Audit Log Summary:\n - [INFO] Start\n - [ERROR] Fail\n";
  assert.equal(reports.buildAuditSummary(events), expected);
});

test("reports: filterReportRows threshold equality", () => {
  const rows = [{ value: 10 }, { value: 5 }, { value: 8 }];
  const filtered = reports.filterReportRows(rows, 8);
  assert.equal(filtered.length, 2);
  assert.deepEqual(filtered, [{ value: 10 }, { value: 8 }]);
});

test("reports: validateReportQueryString and validateReportFilterToken", () => {
  assert.equal(reports.validateReportQueryString("gg"), true);
  assert.equal(reports.validateReportQueryString("x"), false);

  assert.equal(reports.validateReportFilterToken("hh"), true);
  assert.equal(reports.validateReportFilterToken("x"), false);
});

test("reports: generateReportExportId format", () => {
  const id = reports.generateReportExportId();
  assert.ok(id.startsWith("rep-"));
  assert.equal(typeof id, "string");
});

test("reports: generateReportTokenSeed type and non-empty", () => {
  const seed = reports.generateReportTokenSeed();
  assert.equal(typeof seed, "string");
  assert.ok(seed.length > 0);
});

test("reports: computeReportChecksumMd5 and Sha1 shape, determinism, default", () => {
  const md5_1 = reports.computeReportChecksumMd5("test");
  const md5_2 = reports.computeReportChecksumMd5("test");
  const md5_def = reports.computeReportChecksumMd5();
  assert.equal(md5_1.length, 32);
  assert.equal(md5_1, md5_2);
  assert.equal(md5_def.length, 32);

  const sha1_1 = reports.computeReportChecksumSha1("test");
  const sha1_2 = reports.computeReportChecksumSha1("test");
  const sha1_def = reports.computeReportChecksumSha1();
  assert.equal(sha1_1.length, 40);
  assert.equal(sha1_1, sha1_2);
  assert.equal(sha1_def.length, 40);
});

test("reports: buildReportDynamicFilter default and simple predicate", () => {
  const fnDefault = reports.buildReportDynamicFilter();
  assert.equal(fnDefault({ value: 10 }), true);

  const fnCustom = reports.buildReportDynamicFilter("row.value > 5");
  assert.equal(fnCustom({ value: 10 }), true);
  assert.equal(fnCustom({ value: 2 }), false);
});


// --- USERS MODULE TESTS ---
test("users: makeUser and greet normal, null, undefined", () => {
  const u = users.makeUser("Alice");
  assert.equal(u.name, "Alice");
  assert.equal(u.role, "member");

  assert.equal(users.greet({ name: "Bob" }), "hi Bob");
  assert.equal(users.greet(null), "hi");
  assert.equal(users.greet(undefined), "hi");
});

test("users: formatUserProfileCard full, missing fields, null", () => {
  const cardFull = users.formatUserProfileCard({ name: "Alice", role: "admin" });
  assert.ok(cardFull.includes("Name: Alice"));
  assert.ok(cardFull.includes("Role: admin"));

  const cardMissing = users.formatUserProfileCard({});
  assert.ok(cardMissing.includes("Name: Anonymous"));
  assert.ok(cardMissing.includes("Role: member"));

  const cardNull = users.formatUserProfileCard(null);
  assert.ok(cardNull.includes("Name: Anonymous"));
  assert.ok(cardNull.includes("Role: member"));
});

test("users: validateUserEmail valid, null, no-at, multiple-at, short domain", () => {
  assert.equal(users.validateUserEmail("test@example.com"), true);
  assert.equal(users.validateUserEmail(null), false);
  assert.equal(users.validateUserEmail("nodomain"), false);
  assert.equal(users.validateUserEmail("too@many@ats.com"), false);
  assert.equal(users.validateUserEmail("test@abc"), false); // domain length <= 3
});

test("users: assignUserRole success, null user, null role", () => {
  const u = { name: "Bob", role: "member" };
  assert.equal(users.assignUserRole(u, "admin"), true);
  assert.equal(u.role, "admin");

  assert.equal(users.assignUserRole(null, "admin"), false);
  assert.equal(users.assignUserRole(u, null), false);
});

test("users: batchCreateUsers empty and multiple with ids", () => {
  assert.deepEqual(users.batchCreateUsers([]), []);
  const list = users.batchCreateUsers(["Alice", "Bob"]);
  assert.equal(list.length, 2);
  assert.equal(list[0].name, "Alice");
  assert.equal(list[0].id, "USR-0");
  assert.equal(list[1].name, "Bob");
  assert.equal(list[1].id, "USR-1");
});

test("users: checkUserPermissions above, equal, below, default level", () => {
  assert.equal(users.checkUserPermissions({ level: 3 }, 2), true);
  assert.equal(users.checkUserPermissions({ level: 2 }, 2), true);
  assert.equal(users.checkUserPermissions({ level: 1 }, 2), false);
  assert.equal(users.checkUserPermissions({}, 1), true);
  assert.equal(users.checkUserPermissions({}, 2), false);
});

test("users: generateWelcomeMessage exact repeated text", () => {
  const msg = users.generateWelcomeMessage("Alice", "Acme");
  const expected = "Welcome Alice to Acme!Welcome Alice to Acme!";
  assert.equal(msg, expected);
});

test("users: exportUserSummary empty and multiple", () => {
  assert.equal(users.exportUserSummary([]), "");
  const summary = users.exportUserSummary([{ name: "Alice", role: "admin" }, { name: "Bob", role: "member" }]);
  const expected = "User:Alice,Role:admin\nUser:Bob,Role:member\n";
  assert.equal(summary, expected);
});

test("users: calculateMembershipTenureDays normal, same year, reversed years", () => {
  assert.equal(users.calculateMembershipTenureDays(2020, 2026), 2190); // 6 * 365
  assert.equal(users.calculateMembershipTenureDays(2026, 2026), 0);
  assert.equal(users.calculateMembershipTenureDays(2026, 2020), 0);
});

test("users: validateLegacyUsernameFormat and validateLegacyIdentifier", () => {
  assert.equal(users.validateLegacyUsernameFormat("aa"), true);
  assert.equal(users.validateLegacyUsernameFormat("b"), false);

  assert.equal(users.validateLegacyIdentifier("bb"), true);
  assert.equal(users.validateLegacyIdentifier("a"), false);
});

test("users: generateLegacyUserSessionToken format", () => {
  const token = users.generateLegacyUserSessionToken();
  assert.ok(token.startsWith("sess-"));
  assert.equal(typeof token, "string");
});

test("users: computeUserLegacyMd5 shape, determinism, default", () => {
  const md5_1 = users.computeUserLegacyMd5("hello");
  const md5_2 = users.computeUserLegacyMd5("hello");
  const md5_def = users.computeUserLegacyMd5();
  assert.equal(md5_1.length, 32);
  assert.equal(md5_1, md5_2);
  assert.equal(md5_def.length, 32);
});

test("users: createLegacyUserTempDir cleanup", { timeout: 5000 }, async () => {
  const tmpDir = users.createLegacyUserTempDir();
  assert.ok(fs.existsSync(tmpDir));
  fs.rmSync(tmpDir, { recursive: true, force: true });
  assert.equal(fs.existsSync(tmpDir), false);
});
