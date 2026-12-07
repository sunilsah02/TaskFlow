import Project from "../models/Project.js";
import Team from "../models/Team.js";


export const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      teamId,
      deadline,
    } = req.body;

    // 1. Validate project name
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    // 2. Find team
    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // 3. Check whether user belongs to team
    const isMember = team.members.some(
      (id) => id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this team",
      });
    }

    // 4. Validate deadline
    if (deadline && Number.isNaN(Date.parse(deadline))) {
      return res.status(400).json({
        success: false,
        message: "Invalid deadline",
      });
    }

    // 5. Create project
    const project = await Project.create({
      name,
      description,
      team: teamId,
      createdBy: req.user._id,
      members: [req.user._id],
      deadline: deadline || null,
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 2. Get All Projects
export const getProjects = async (req, res) => {
  try {
    // Find teams where logged-in user is a member
    const teams = await Team.find({
      members: req.user._id,
    }).select("_id");

    // Extract team IDs
    const teamIds = teams.map((team) => team._id);

    // Find projects belonging to those teams
    const projects = await Project.find({
      team: { $in: teamIds },
    })
      .populate("team", "name")
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
