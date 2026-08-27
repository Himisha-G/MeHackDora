const express = require("express");
const router = express.Router();
const User = require("../models/User.cjs");
const {
  hashPassword,
  verifyPassword,
  signJwt,
  verifyJwt,
  verifyGoogleToken,
} = require("../utils/auth.cjs");

/**
 * Middleware to extract and verify Bearer JWT token
 */
async function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = verifyJwt(token);
    const user = await User.findById(payload.id);

    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/**
 * POST /api/auth/register
 * Register a new user with name, email, and password
 */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    if (!email || !email.trim() || !email.includes("@")) {
      return res.status(400).json({ message: "A valid email address is required" });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      return res.status(400).json({ message: "An account with this email already exists. Please log in." });
    }

    const hashedPassword = hashPassword(password);
    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      provider: "local",
    });

    await user.save();

    const token = signJwt({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    return res.status(201).json({
      message: "Account created successfully",
      user: user.toJSON(),
      token,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ message: error.message || "Failed to register account" });
  }
});

/**
 * POST /api/auth/login
 * Sign in with email and password
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.password && user.googleId) {
      return res.status(400).json({
        message: "This account was registered with Google. Please use 'Sign in with Google'.",
      });
    }

    const isValid = verifyPassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signJwt({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    return res.json({
      message: "Signed in successfully",
      user: user.toJSON(),
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: error.message || "Failed to sign in" });
  }
});

/**
 * POST /api/auth/google
 * Sign in or Sign up with Google OAuth ID token credential
 */
router.post("/google", async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: "Google credential token is required" });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
    const googleData = await verifyGoogleToken(credential, clientId);

    const normalizedEmail = googleData.email.trim().toLowerCase();
    let user = await User.findOne({
      $or: [{ googleId: googleData.googleId }, { email: normalizedEmail }],
    });

    if (user) {
      // Update Google ID and avatar if needed
      let hasUpdates = false;
      if (!user.googleId) {
        user.googleId = googleData.googleId;
        hasUpdates = true;
      }
      if (googleData.avatar && (!user.avatar || user.avatar.includes("googleusercontent.com"))) {
        user.avatar = googleData.avatar;
        hasUpdates = true;
      }
      if (hasUpdates) {
        await user.save();
      }
    } else {
      // Create new Google user
      user = new User({
        name: googleData.name || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        avatar: googleData.avatar || "",
        googleId: googleData.googleId,
        provider: "google",
      });
      await user.save();
    }

    const token = signJwt({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    return res.json({
      message: "Google sign-in successful",
      user: user.toJSON(),
      token,
    });
  } catch (error) {
    console.error("Google auth error:", error);
    return res.status(500).json({ message: error.message || "Failed to authenticate with Google" });
  }
});

/**
 * GET /api/auth/me
 * Get current authenticated user details
 */
router.get("/me", authenticateToken, (req, res) => {
  return res.json({
    user: req.user.toJSON(),
  });
});

/**
 * POST /api/auth/logout
 */
router.post("/logout", (req, res) => {
  return res.json({ success: true, message: "Logged out successfully" });
});

module.exports = router;
