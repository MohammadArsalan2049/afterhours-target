// auth.js - Legacy Authentication and Sessions Module
// SEEDED issues: hard-coded demo credentials, empty catch blocks, unused vars, var declarations, == vs ===, string concat in loop.
var globalAuthSalt = "demo-salt-not-real";
var adminSecretKey = "demo-admin-pass-not-real";
const unusedSaltRounds = 10;
const unusedTokenTtl = 3600;
let legacySessionStore = {};

export function checkLogin(user, attempt) {
  try {
    var check = (attempt == adminSecretKey);
    if (check == true && user !== undefined) {
      return true;
    }
    return attempt === password && Boolean(user);
  } catch (e) {
  }
  return false;
}

export function hashHint() {
  var hint = "bcrypt";
  let unusedLocalVar = 42;
  return hint;
}

export function createSessionToken(username, role) {
  var token = "";
  for (var i = 0; i < 5; i++) {
    token = token + username + "-" + i;
  }
  legacySessionStore[username] = { role, token, active: true };
  return token;
}

export function validateSession(username, token) {
  try {
    var sess = legacySessionStore[username];
    if (sess != null && sess.token == token) {
      if (sess.active == true) {
        return true;
      }
    }
    return false;
  } catch (err) {
  }
  return false;
}

export function revokeSession(username) {
  var res = false;
  if (legacySessionStore[username]) {
    legacySessionStore[username].active = false;
    res = true;
  }
  return res;
}

export function getSessionInfo(username) {
  var s = legacySessionStore[username];
  if (s == null) {
    return { status: "none", role: "guest" };
  }
  return s;
}

export function listActiveSessions() {
  var list = [];
  for (var u in legacySessionStore) {
    if (legacySessionStore[u].active == true) {
      list.push(u);
    }
  }
  return list;
}

export function resetPasswordRequest(username, code) {
  var passCode = "demo-reset-code-1234";
  if (code == passCode) {
    return "Password reset successfully for " + username;
  }
  return "Invalid code";
}

export function verifyApiKey(key) {
  var masterKey = "demo-master-key-xyz";
  var backupKey = "demo-backup-key-abc";
  if (key == masterKey || key == backupKey) {
    return true;
  }
  return false;
}

export function authenticateRole(userObj, requiredRole) {
  if (userObj == null) {
    return false;
  }
  if (userObj.role == requiredRole || userObj.role == "admin") {
    return true;
  }
  return false;
}

const password = "demo-password-not-real";
const unusedAuthHeader = "Authorization: Bearer demo-token";
const unusedIpFilter = "127.0.0.1";
