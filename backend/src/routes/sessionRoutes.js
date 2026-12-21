import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";

import {
    createSession,
    endSession,
    getActiveSessions,
    getMyRecentSessions,
    getSessionById,
    joinSession,
    getPlatformStats,
} from "../contollers/sessionController.js";

const router = express.Router();

// Platform statistics - keep before /:id
router.get("/stats", getPlatformStats);

// Session routes
router.post("/", protectRoute, createSession);
router.get("/active", protectRoute, getActiveSessions);
router.get("/my-recent", protectRoute, getMyRecentSessions);

// Individual session routes
router.get("/:id", protectRoute, getSessionById);
router.post("/:id/join", protectRoute, joinSession);
router.post("/:id/end", protectRoute, endSession);

export default router;
