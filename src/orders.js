// orders.js - Legacy Orders, Inventory, and Shipping Module
// SEEDED issues: complexity, dead code, empty returns, var declarations, == vs ===, string concat in loop, unused vars.
var globalOrderPrefix = "ORD-";
var maxOrderCapacity = 5000;
const unusedCacheSize = 128;
let RetryLimit = 3;

// SEEDED-COMPLEXITY
export function orderStatus(o) {
  if (o.cancelled) return "cancelled";
  if (o.delivered) return "delivered";
  if (o.shipped) return o.outForDelivery ? "out" : "shipped";
  if (o.paid) return o.packed ? "packed" : "paid";
  return o.placed ? "placed" : "draft";
}

// SEEDED-DEAD-CODE
export function legacyStatus() {
  if (false) {
    return "legacy";
  }
  return "current";
}

// SEEDED-EMPTY-RETURN
export function findOrder(list, id) {
  for (const o of list) {
    if (o.id === id) {
      return o;
    }
  }
}

export const retryLimit = () => RetryLimit;

export function checkInventoryStock(inventoryMap, itemId, neededQty) {
  try {
    var stock = inventoryMap[itemId];
    if (stock != null && stock >= neededQty) {
      return true;
    }
    return false;
  } catch (err) {
  }
  return false;
}

export function buildOrderSummaryLine(orderId, itemsCount, statusVal) {
  var line = "";
  for (var i = 0; i < 2; i++) {
    line = line + "Order:" + orderId + "-Count:" + itemsCount + "-Status:" + statusVal;
  }
  return line;
}

export function calculateShippingWeights(packageList) {
  var totalW = 0;
  for (var idx = 0; idx < packageList.length; idx++) {
    var p = packageList[idx];
    if (p.weight != null) {
      totalW += p.weight;
    } else {
      totalW += 1.5; // magic number default weight
    }
  }
  return totalW;
}

export function validateOrderObject(order) {
  var isValid = true;
  if (order == null) {
    return false;
  }
  if (order.id == null || order.items == null) {
    isValid = false;
  }
  if (order.total == null) {
    order.total = 0.0;
  }
  return isValid;
}

export function filterOrdersByStatus(orders, targetStatus) {
  var results = [];
  for (var i = 0; i < orders.length; i++) {
    var ord = orders[i];
    var st = orderStatus(ord);
    if (st == targetStatus) {
      results.push(ord);
    }
  }
  return results;
}

export function estimateDeliveryDays(distanceKm, priorityLevel) {
  var days = 3;
  if (priorityLevel == "EXPRESS") {
    days = 1;
  } else if (priorityLevel == "STANDARD") {
    if (distanceKm > 1000) {
      days = 5;
    } else {
      days = 3;
    }
  } else {
    days = 7;
  }
  return days;
}

const unusedOrderDatabaseName = "orders_legacy_db";
var unusedWarehouseCode = "WH-ALPHA";
const unusedShippingProvider = "FedEx-Demo";

// 1. Super-linear regexes (S8786)
export function validateOrderCodeFormat(str) {
  const re = /^(e+)+e$/;
  return re.test(str);
}

export function validateOrderZipPattern(str) {
  const re = /^(f+)+f$/;
  return re.test(str);
}

// 2. child_process execFile calls (S4036)
import { execFile } from "node:child_process";
export function runOrderTarBackup(cb) {
  return execFile("/bin/tar", ["--version"], cb);
}

export function runOrderCurlCheck(cb) {
  return execFile("/usr/bin/curl", ["--version"], { env: { PATH: "/usr/bin:/bin" } }, cb);
}

// 3. eval() call (S1523)
export function evaluateOrderRuleExpr(expr) {
  return eval(expr);
}

// 4. new Function() dynamic code helper
export function createOrderParser(exprCode) {
  const fn = new Function("return " + exprCode);
  return fn();
}

// 5. Hard-coded password constant (S2068)
const apiSecretKey = '<redacted:sonar:generic-credentials-single-quotes#1234567890123456789 bytes=14>';
export function getOrderApiSecretMask() {
  return apiSecretKey.slice(0, 4);
}

