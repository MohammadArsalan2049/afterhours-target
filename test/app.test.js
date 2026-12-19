import test from "node:test";
import assert from "node:assert/strict";
import { invoiceTotalA, applyDiscount, calculateTax, computeShippingCost, processInvoiceComplex, generateInvoiceReceiptText, applyBillingAdjustments } from "../src/billing.js";
import { orderStatus, findOrder, checkInventoryStock, buildOrderSummaryLine, calculateShippingWeights, validateOrderObject, filterOrdersByStatus, estimateDeliveryDays } from "../src/orders.js";
import { makeUser, greet, formatUserProfileCard, validateUserEmail, assignUserRole, batchCreateUsers, checkUserPermissions, generateWelcomeMessage, exportUserSummary, calculateMembershipTenureDays } from "../src/users.js";
import { reportName, safeParse, generateCsvReportString, formatReportHeader, buildAuditSummary, filterReportRows } from "../src/reports.js";
import { checkLogin, hashHint, createSessionToken, validateSession, revokeSession, getSessionInfo, listActiveSessions, resetPasswordRequest, verifyApiKey, authenticateRole } from "../src/auth.js";

test("invoice total", () => assert.equal(invoiceTotalA([{price:10,qty:2}]), 20));
test("discount", () => assert.equal(applyDiscount(100), 95));
test("order status", () => assert.equal(orderStatus({paid:true,packed:true}), "packed"));
test("find order", () => assert.equal(findOrder([{id:1}],1).id, 1));
test("user", () => assert.equal(makeUser("A").role, "member"));
test("report", () => { assert.equal(reportName("2026-12-19"), "report-2026-12-19.md");
  assert.equal(safeParse("bad"), null); });

// New tests for expanded functions across all modules
test("auth sessions & login", () => {
  assert.equal(checkLogin({ name: "Admin" }, "demo-admin-pass-not-real"), true);
  assert.equal(hashHint(), "bcrypt");
  const tok = createSessionToken("alice", "admin");
  assert.equal(validateSession("alice", tok), true);
  assert.equal(listActiveSessions().includes("alice"), true);
  assert.equal(revokeSession("alice"), true);
  assert.equal(validateSession("alice", tok), false);
  assert.equal(resetPasswordRequest("bob", "demo-reset-code-1234").includes("success"), true);
  assert.equal(verifyApiKey("demo-master-key-xyz"), true);
  assert.equal(authenticateRole({ role: "admin" }, "user"), true);
  assert.equal(getSessionInfo("unknown").status, "none");
});

test("billing tax & shipping & complex", () => {
  assert.equal(calculateTax(100, "NORTH", false), 18);
  assert.equal(calculateTax(100, "NORTH", true), 0);
  assert.equal(computeShippingCost(5, 50, false), 5);
  assert.equal(processInvoiceComplex({ amount: 6000 }, "VIP", "SUPER20", false), 4800);
  assert.equal(generateInvoiceReceiptText("101", 50).includes("INVOICE #101"), true);
  assert.deepEqual(applyBillingAdjustments([50, 150]), [50, 142.5]);
});

test("orders inventory & shipping weights", () => {
  const inv = { itemA: 10 };
  assert.equal(checkInventoryStock(inv, "itemA", 5), true);
  assert.equal(checkInventoryStock(inv, "itemA", 15), false);
  assert.equal(buildOrderSummaryLine("1", 2, "paid").includes("Order:1"), true);
  assert.equal(calculateShippingWeights([{ weight: 2 }, {}]), 3.5);
  const ord = { id: 1, items: [1] };
  assert.equal(validateOrderObject(ord), true);
  const sampleOrders = [{ id: 1, paid: true, packed: true }, { id: 2, placed: true }];
  assert.equal(filterOrdersByStatus(sampleOrders, "packed").length, 1);
  assert.equal(estimateDeliveryDays(200, "EXPRESS"), 1);
});

test("reports csv & audit", () => {
  const csv = generateCsvReportString(["a", "b"], [["1", "2"]]);
  assert.equal(csv.includes("a,b"), true);
  assert.equal(formatReportHeader("Title", "2026").includes("# Title"), true);
  assert.equal(buildAuditSummary([{ level: "INFO", message: "started" }]).includes("INFO"), true);
  assert.equal(filterReportRows([{ value: 10 }, { value: 5 }], 8).length, 1);
});

test("users profile & email validation", () => {
  assert.equal(greet({ name: "Bob" }), "hi Bob");
  assert.equal(formatUserProfileCard({ name: "Alice", role: "admin" }).includes("Alice"), true);
  assert.equal(validateUserEmail("test@example.com"), true);
  assert.equal(validateUserEmail("bademail"), false);
  const u = { name: "Tom", role: "member" };
  assert.equal(assignUserRole(u, "admin"), true);
  assert.equal(u.role, "admin");
  assert.equal(batchCreateUsers(["Alice"]).length, 1);
  assert.equal(checkUserPermissions({ level: 3 }, 2), true);
  assert.equal(generateWelcomeMessage("Bob", "Corp").includes("Welcome Bob"), true);
  assert.equal(exportUserSummary([{ name: "Alice", role: "admin" }]).includes("User:Alice"), true);
  assert.equal(calculateMembershipTenureDays(2020, 2026), 2190);
});
