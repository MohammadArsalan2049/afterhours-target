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
