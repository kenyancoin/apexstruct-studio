/* ==========================================================================
   ApexStruct Studio — Zero-Dependency Crypto Authentication Middleware
   Uses Node.js native scryptSync + HMAC-SHA256 signed bearer tokens
   ========================================================================== */

const crypto = require("crypto");

const FALLBACK_SECRET = crypto
  .createHash("sha256")
  .update(`apexstruct-dev-secret-${process.cwd()}`)
  .digest("hex");

function getSecret() {
  return process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16
    ? process.env.AUTH_SECRET
    : FALLBACK_SECRET;
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function base64UrlDecode(input) {
  let str = String(input).replaceAll("-", "+").replaceAll("_", "/");
  while (str.length % 4) str += "=";
  return Buffer.from(str, "base64").toString("utf8");
}

function verifyPassword(plain, storedHash) {
  if (!plain || !storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const derived = crypto.scryptSync(String(plain), salt, 64);
  const stored = Buffer.from(keyHex, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function signToken(user) {
  const ttlHours = Number(process.env.TOKEN_TTL_HOURS) || 24;
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "APEX" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      iat: Date.now(),
      exp: Date.now() + ttlHours * 3600 * 1000
    })
  );
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(`${header}.${payload}`)
    .digest("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
  return `${header}.${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(`${header}.${payload}`)
    .digest("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function extractBearer(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7).trim();
  return null;
}

function requireAuth(req, res, next) {
  const token = extractBearer(req);
  const claims = verifyToken(token);
  if (!claims) {
    return res.status(401).json({ error: "Authentication required or session expired." });
  }
  req.user = claims;
  return next();
}

function requireAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Administrator privileges required." });
    }
    return next();
  });
}

function optionalAuth(req, _res, next) {
  const token = extractBearer(req);
  req.user = token ? verifyToken(token) : null;
  return next();
}

module.exports = {
  verifyPassword,
  signToken,
  verifyToken,
  requireAuth,
  requireAdmin,
  optionalAuth
};