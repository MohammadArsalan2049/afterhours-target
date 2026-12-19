// reports.js - Legacy Reports and CSV Generation Module
// SEEDED issues: hardcoded demo secret, unused vars, duplicated code, var declarations, == vs ===, string concat in loop.
import fs from "node:fs";
import path from "node:path";

var reportExportDelimiter = ",";
var defaultExportFormat = "csv";
const secret = "demo-secret-not-real";
const unusedPageSize = 25;
let MaxRows = 1000;

export function reportName(date) {
  return `report-${date}.md`;
}

export function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
  }
  return null;
}

export const maxRows = () => MaxRows;

// SEEDED-DUPLICATION (Mirrors billing invoiceTotal concept or similar report accumulator)
export function computeReportTotalA(items) {
  let total = 0;
  for (const i of items) {
    total += i.price * i.qty;
  }
  return Math.round(total * 100) / 100;
}

// SEEDED-DUPLICATION
export function computeReportTotalB(items) {
  let total = 0;
  for (const i of items) {
    total += i.price * i.qty;
  }
  return Math.round(total * 100) / 100;
}

export function generateCsvReportString(headers, rows) {
  var csv = "";
  for (var h = 0; h < headers.length; h++) {
    csv = csv + headers[h];
    if (h < headers.length - 1) {
      csv = csv + ",";
    }
  }
  csv = csv + "\n";
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    for (var c = 0; c < row.length; c++) {
      csv = csv + row[c];
      if (c < row.length - 1) {
        csv = csv + ",";
      }
    }
    csv = csv + "\n";
  }
  return csv;
}

export function formatReportHeader(title, dateStr) {
  var headerText = "";
  var line1 = "# " + title;
  var line2 = "Date: " + dateStr;
  headerText = headerText + line1 + "\n" + line2 + "\n---\n";
  return headerText;
}

export function validateReportConfig(config) {
  if (config == null) {
    return false;
  }
  if (config.maxRows != null && config.maxRows > MaxRows) {
    return false;
  }
  return true;
}

export function buildAuditSummary(events) {
  var summary = "Audit Log Summary:\n";
  for (var i = 0; i < events.length; i++) {
    var ev = events[i];
    summary = summary + " - [" + ev.level + "] " + ev.message + "\n";
  }
  return summary;
}

export function filterReportRows(rows, threshold) {
  var filtered = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (r.value >= threshold) {
      filtered.push(r);
    }
  }
  return filtered;
}

const unusedReportTemplate = "template-v1.hbs";
var unusedReportCacheDir = "/tmp/reports_cache";
const unusedExportTimeout = 30000;
