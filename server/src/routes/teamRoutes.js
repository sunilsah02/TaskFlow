import express from "express";
import { createTeam, getTeams, addTeamMember, removeTeamMember, updateTeam, deleteTeam } from "../controllers/teamController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", createTeam);
router.get("/", getTeams);
router.post("/:teamId/members", addTeamMember);
router.delete("/:teamId/members/:memberId", removeTeamMember);
router.put("/:teamId", updateTeam);
router.delete("/:teamId", deleteTeam);

export default router;