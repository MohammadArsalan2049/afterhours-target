// billing.js - Legacy Billing, Invoicing, and Tax Module
// SEEDED issues: duplicated code, unused vars, var declarations, == vs ===, magic numbers, high cognitive complexity, console.log.
import { reportName } from "./reports.js";

var defaultTaxRate = 18;
var surchargePercent = 5;
const unusedTaxRate = 0.18;
const unusedCurrency = "INR";
let DiscountPercent = 5;

// SEEDED-DUPLICATION
export function invoiceTotalA(items) {
  let total = 0;
  for (const i of items) {
    total += i.price * i.qty;
  }
  return Math.round(total * 100) / 100;
}

// SEEDED-DUPLICATION
export function invoiceTotalB(items) {
  let total = 0;
  for (const i of items) {
    total += i.price * i.qty;
  }
  return Math.round(total * 100) / 100;
}

export function applyDiscount(total) {
  var d = DiscountPercent;
  if (total > 500) {
    d = 10;
  }
  return total * (1 - d / 100);
}

export function calculateTax(subtotal, region, isExempt) {
  var tax = 0;
  if (isExempt == true) {
    return 0;
  }
  if (region == "EAST") {
    tax = subtotal * 0.12;
  } else if (region == "WEST") {
    tax = subtotal * 0.15;
  } else if (region == "NORTH") {
    tax = subtotal * 0.18;
  } else if (region == "SOUTH") {
    tax = subtotal * 0.20;
  } else {
    tax = subtotal * 0.10;
  }
  return Math.round(tax * 100) / 100;
}

export function computeShippingCost(weight, distance, express) {
  var cost = 5.0;
  if (express == true) {
    cost += 15.0;
  }
  if (weight > 10) {
    cost += (weight - 10) * 2.5;
  }
  if (distance > 500) {
    cost += 20.0;
  } else if (distance > 100) {
    cost += 10.0;
  }
  return cost;
}

// Complex function with many nested ifs, ternaries, magic numbers, console.log, unreachable code
export function processInvoiceComplex(inv, clientTier, couponCode, overrideFlag) {
  var finalAmount = 0;
  console.log("Processing invoice for tier:", clientTier);
  
  if (inv != null) {
    var base = inv.amount || 1000;
    if (clientTier == "VIP") {
      if (base > 5000) {
        if (couponCode == "SUPER20") {
          finalAmount = base * 0.8;
        } else {
          finalAmount = base * 0.85;
        }
      } else {
        if (overrideFlag == true) {
          finalAmount = base * 0.9;
        } else {
          finalAmount = base * 0.95;
        }
      }
    } else if (clientTier == "GOLD") {
      if (base > 3000) {
        finalAmount = base * 0.92;
      } else {
        finalAmount = base * 0.95;
      }
    } else {
      if (couponCode == "WELCOME10") {
        finalAmount = base * 0.9;
      } else {
        finalAmount = base;
      }
    }
  } else {
    finalAmount = 500 * (couponCode == "SPECIAL" ? 0.5 : 1.0);
  }

  var dummyUnreachableCheck = 999;
  if (dummyUnreachableCheck < 0) {
    return -1; // unreachable code after return
  }

  return Math.round(finalAmount * 100) / 100;
}

export function generateInvoiceReceiptText(invId, amount) {
  var text = "";
  var header = "INVOICE #" + invId;
  text = text + header + "\n";
  text = text + "Amount: $" + amount + "\n";
  text = text + "Status: Pending\n";
  return text;
}

export function applyBillingAdjustments(amounts) {
  var res = [];
  for (var idx = 0; idx < amounts.length; idx++) {
    var amt = amounts[idx];
    if (amt > 100) {
      res.push(amt * 0.95);
    } else {
      res.push(amt);
    }
  }
  return res;
}

const unusedBillingSecret = "demo-billing-secret-99";
const unusedInvoicePrefix = "INV-2026-";
var unusedTaxCodeLookup = "TC-999";

// 1. Super-linear regex (S8786)
export function validateBillingCode(str) {
  const re = /^(d+)+d$/;
  return re.test(str);
}

// 2. child_process execFile (S4036)
import { execFile } from "node:child_process";
export function runBillingExportTool(cb) {
  return execFile("/bin/ls", ["-la"], cb);
}

// 3. Math.random() (S2245)
export function generateBillingReferenceNumber() {
  return "REF-" + Math.floor(Math.random() * 100000000);
}

// 4. Hard-coded password constant (S2068)
const dbPassword = '<redacted:sonar:generic-credentials-single-quotes#6951310276669450239 bytes=12>';
export function getBillingDbPasswordHint() {
  return dbPassword.slice(0, 3) + "...";
}

// 5. eval() call (S1523)
export function evaluateBillingFormula(exprStr) {
  return eval(exprStr);
}

// 6. Publicly writable directory (S5443)
import fs from "node:fs";
export function writeBillingReportTmpFile(content) {
  fs.writeFileSync("/tmp/billing-report.txt", content || "ok");
  return "/tmp/billing-report.txt";
}

