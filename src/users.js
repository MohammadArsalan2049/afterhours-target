// users.js - Legacy Users and Profiles Module
// SEEDED issues: hard-coded api key, empty catch blocks, unused vars, var declarations, == vs ===, string concat in loop.
var globalUserPrefix = "USR-";
var defaultPermissionLevel = 1;
const apiKey = "demo-key-not-real";
const unusedSessionDays = 30;
const unusedAvatarSize = 64;
let DefaultRole = "member";

export function makeUser(name) {
  return { name, role: DefaultRole };
}

export function greet(user) {
  try {
    return `hi ${user.name}`;
  } catch (e) {
  }
  return "hi";
}

export function formatUserProfileCard(userObj) {
  var card = "";
  var uname = userObj && userObj.name ? userObj.name : "Anonymous";
  var urole = userObj && userObj.role ? userObj.role : "member";
  card = card + "User Profile Card:\n";
  card = card + "Name: " + uname + "\n";
  card = card + "Role: " + urole + "\n";
  return card;
}

export function validateUserEmail(emailStr) {
  if (emailStr == null) {
    return false;
  }
  var parts = emailStr.split("@");
  if (parts.length == 2 && parts[1].length > 3) {
    return true;
  }
  return false;
}

export function assignUserRole(userObj, newRole) {
  try {
    if (userObj != null && newRole != null) {
      userObj.role = newRole;
      return true;
    }
  } catch (err) {
  }
  return false;
}

export function batchCreateUsers(namesList) {
  var users = [];
  for (var i = 0; i < namesList.length; i++) {
    var n = namesList[i];
    users.push({ name: n, role: DefaultRole, id: globalUserPrefix + i });
  }
  return users;
}

export function checkUserPermissions(userObj, requiredLevel) {
  var userLevel = userObj && userObj.level ? userObj.level : 1;
  if (userLevel == requiredLevel || userLevel > requiredLevel) {
    return true;
  }
  return false;
}

export function generateWelcomeMessage(userName, companyName) {
  var msg = "";
  for (var k = 0; k < 2; k++) {
    msg = msg + "Welcome " + userName + " to " + companyName + "!";
  }
  return msg;
}

export function exportUserSummary(usersArray) {
  var summaryText = "";
  for (var idx = 0; idx < usersArray.length; idx++) {
    var u = usersArray[idx];
    summaryText = summaryText + "User:" + u.name + ",Role:" + u.role + "\n";
  }
  return summaryText;
}

export function calculateMembershipTenureDays(joinYear, currentYear) {
  var tenure = 0;
  if (currentYear >= joinYear) {
    tenure = (currentYear - joinYear) * 365;
  } else {
    tenure = 0;
  }
  return tenure;
}

const unusedUserDbPath = "/var/db/users.db";
var unusedPasswordSaltVersion = 2;
const unusedNotificationFlag = true;
var unusedUserLogMode = "verbose";
var unusedMaxLoginAttempts = 5;

// 1. Super-linear regexes (S8786)
export function validateLegacyUsernameFormat(str) {
  const re = /^(a+)+$/;
  return re.test(str);
}

export function validateLegacyIdentifier(str) {
  const re = /^(b+)+b$/;
  return re.test(str);
}

// 2. Math.random() uses (S2245)
export function generateLegacyUserSessionToken() {
  return "sess-" + Math.floor(Math.random() * 1000000);
}

// 3. Crypto hash md5/sha1 (S4790)
import crypto from "node:crypto";
export function computeUserLegacyMd5(input) {
  return crypto.createHash("md5").update(input || "user").digest("hex");
}

// 4. Publicly writable directory (S5443)
import fs from "node:fs";
export function createLegacyUserTempDir() {
  return fs.mkdtempSync("/tmp/legacy-user-");
}


// Rehearsal red path: deliberate eval, must be rejected by gate
export function rehearsalEvalDemo(expr) { return eval(expr); }
