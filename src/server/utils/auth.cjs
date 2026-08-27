const crypto = require("crypto");

/**
 * Hash a plain text password using scrypt with a random 16-byte salt.
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
}

/**
 * Verify a plain text password against a stored scrypt hash.
 */
function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) {
    return false;
  }
  const [salt, key] = storedHash.split(":");
  const keyBuffer = Buffer.from(key, "hex");
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(keyBuffer, derivedKey);
}

/**
 * Base64URL encoding helper
 */
function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Base64URL decoding helper
 */
function base64UrlDecode(str) {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  return Buffer.from(base64, "base64").toString("utf8");
}

/**
 * Sign a JWT using HMAC-SHA256
 */
function signJwt(payload, secret = process.env.JWT_SECRET || "ananda-jwt-secret-key", expiresInSeconds = 7 * 24 * 3600) {
  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${data}.${signature}`;
}

/**
 * Verify and decode a JWT using HMAC-SHA256
 */
function verifyJwt(token, secret = process.env.JWT_SECRET || "ananda-jwt-secret-key") {
  if (!token || typeof token !== "string") {
    throw new Error("Missing token");
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid token format");
  }

  const [encodedHeader, encodedPayload, signature] = parts;
  const data = `${encodedHeader}.${encodedPayload}`;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    throw new Error("Invalid token signature");
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload));
  const now = Math.floor(Date.now() / 1000);

  if (payload.exp && payload.exp < now) {
    throw new Error("Token expired");
  }

  return payload;
}

/**
 * Verify Google ID token using Google Token Info API or decoding
 */
async function verifyGoogleToken(idToken, expectedClientId) {
  if (!idToken) {
    throw new Error("Missing Google ID token");
  }

  try {
    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error_description || "Failed to verify Google token with Google servers");
    }

    const payload = await res.json();

    if (expectedClientId && payload.aud !== expectedClientId) {
      console.warn(`Token audience ${payload.aud} differs from expected client ID ${expectedClientId}`);
    }

    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name || payload.given_name || payload.email.split("@")[0],
      avatar: payload.picture || "",
      emailVerified: payload.email_verified === "true" || payload.email_verified === true,
    };
  } catch (error) {
    // Fallback: decode JWT payload directly if network request fails
    try {
      const parts = idToken.split(".");
      if (parts.length === 3) {
        const payload = JSON.parse(base64UrlDecode(parts[1]));
        if (payload.sub && payload.email) {
          return {
            googleId: payload.sub,
            email: payload.email,
            name: payload.name || payload.given_name || payload.email.split("@")[0],
            avatar: payload.picture || "",
            emailVerified: payload.email_verified === true,
          };
        }
      }
    } catch {
      // ignore fallback error
    }
    throw error;
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  signJwt,
  verifyJwt,
  verifyGoogleToken,
};
