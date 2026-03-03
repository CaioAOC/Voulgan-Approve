import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import {
  createReview,
  getMetrics,
  listClientsWithStats,
  listDriveMappings,
  listVideos,
} from "./store.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_ID.trim()) {
  console.error("[startup] Missing required env: GOOGLE_CLIENT_ID");
  process.exit(1);
}

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || !JWT_SECRET.trim()) {
  console.error("[startup] Missing required env: JWT_SECRET");
  process.exit(1);
}

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.includes(origin) || ALLOWED_ORIGINS.includes("*")) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(express.json());

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Token not provided",
    });
  }

  return jwt.verify(token, JWT_SECRET, (error, user) => {
    if (error) {
      return res.status(403).json({
        success: false,
        message: "Invalid token",
      });
    }
    req.user = user;
    return next();
  });
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }
    return next();
  };
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "SOMA Approve Backend",
  });
});

app.post("/api/auth/google", async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential not provided",
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload?.email || "";
    const role = ADMIN_EMAILS.includes(email.toLowerCase()) ? "admin" : "client";

    const user = {
      id: payload?.sub || "",
      email,
      name: payload?.name || "",
      role,
      avatarUrl: payload?.picture,
    };

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    return res.json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Google authentication failed",
      error: error.message,
    });
  }
});

app.get("/api/videos", authenticateToken, (req, res) => {
  const { status, clientId } = req.query;
  const videos = listVideos({
    status: typeof status === "string" ? status : undefined,
    clientId: typeof clientId === "string" ? clientId : undefined,
    user: req.user,
  });

  return res.json({
    success: true,
    videos,
  });
});

app.post("/api/reviews", authenticateToken, requireRole("client", "admin"), (req, res) => {
  const { videoId, status, feedback, feedbackCategories } = req.body;

  if (!videoId || !status) {
    return res.status(400).json({
      success: false,
      message: "videoId and status are required",
    });
  }

  const result = createReview({
    videoId,
    status,
    feedback,
    feedbackCategories,
    user: req.user,
  });

  if (result.error === "VIDEO_NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "Video not found",
    });
  }

  if (result.error === "FORBIDDEN") {
    return res.status(403).json({
      success: false,
      message: "You do not have access to this video",
    });
  }

  if (result.error === "INVALID_STATUS") {
    return res.status(400).json({
      success: false,
      message: "status must be approved or rejected",
    });
  }

  return res.json({
    success: true,
    review: result.review,
    video: result.video,
  });
});

app.get("/api/clients", authenticateToken, requireRole("admin"), (req, res) => {
  return res.json({
    success: true,
    clients: listClientsWithStats(),
  });
});

app.get("/api/metrics", authenticateToken, requireRole("admin"), (req, res) => {
  return res.json({
    success: true,
    metrics: getMetrics(),
  });
});

app.get("/api/drive/client-folders", authenticateToken, requireRole("admin"), (req, res) => {
  return res.json({
    success: true,
    mappings: listDriveMappings(),
  });
});

app.post("/api/drive/sync", authenticateToken, requireRole("admin"), (req, res) => {
  return res.json({
    success: true,
    message: "Drive sync started",
    videos: [],
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`SOMA Approve Backend listening on port ${PORT}`);
  console.log(`Mode: ${process.env.NODE_ENV || "development"}`);
  console.log(`Admins configured: ${ADMIN_EMAILS.length}`);
});
