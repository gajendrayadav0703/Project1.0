import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";

import {
  importAndSaveProblem,
  getMySavedProblems,
  getImportedProblemById,
  updateSavedProblemDetails
} from "../contollers/problemController.js";

const router = express.Router();

router.post("/import", protectRoute, importAndSaveProblem);

router.get("/my-problems", protectRoute, getMySavedProblems);

router.get("/:id", protectRoute, getImportedProblemById);

router.put("/:id/details", protectRoute, updateSavedProblemDetails);

export default router;