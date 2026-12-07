import User from "../models/User.js";
import Team from "../models/Team.js";

// 1. Create Team
export const createTeam = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validate team name
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Team name is required",
      });
    }

    // Create new team
    const team = await Team.create({
      name,
      description,
      createdBy: req.user._id,
      members: [req.user._id],
    });

    res.status(201).json({
      success: true,
      message: "Team created successfully",
      team,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 2. Get All Teams
export const getTeams = async (req, res) => {
  try {
    const teams = await Team.find({
      members: req.user._id,
    })
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      teams,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 3. Add Team Member
export const addTeamMember = async (req, res) => {
  try {
    const { email } = req.body;
    const { teamId } = req.params;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Member email is required",
      });
    }

    // Find team
    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Only team creator can add members
    if (team.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only team creator can add members",
      });
    }

    // Find registered user
    const member = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please ask them to register first.",
      });
    }

    // Check if already a member
    if (team.members.some(
      (id) => id.toString() === member._id.toString()
    )) {
      return res.status(409).json({
        success: false,
        message: "User is already a team member",
      });
    }

    // Add member
    team.members.push(member._id);
    await team.save();

    res.status(200).json({
      success: true,
      message: "Team member added successfully",
      team,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 4. Remove Team Member
export const removeTeamMember = async (req, res) => {
  try {
    const { teamId, memberId } = req.params;

    // Find team
    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Only team creator can remove members
    if (team.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only team creator can remove members",
      });
    }

    // Creator cannot remove themselves
    if (team.createdBy.toString() === memberId) {
      return res.status(400).json({
        success: false,
        message: "Team creator cannot be removed",
      });
    }

    // Check if member exists in team
    const isMember = team.members.some(
      (id) => id.toString() === memberId
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "Member not found in this team",
      });
    }

    // Remove member
    team.members = team.members.filter(
      (id) => id.toString() !== memberId
    );

    await team.save();

    res.status(200).json({
      success: true,
      message: "Team member removed successfully",
      team,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


 // 5. Update Team
export const updateTeam = async (req, res) => {
  try {
    const { name, description } = req.body;
    const { teamId } = req.params;

    // Find team
    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Only creator can update team
    if (team.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only team creator can update team",
      });
    }

    // Update name if provided
    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Team name cannot be empty",
        });
      }

      team.name = name;
    }

    // Update description if provided
    if (description !== undefined) {
      team.description = description;
    }

    await team.save();

    res.status(200).json({
      success: true,
      message: "Team updated successfully",
      team,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. Delete Team
export const deleteTeam = async (req, res) => {
  try {
    const { teamId } = req.params;

    // Find team
    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Check team creator
    if (team.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only team creator can delete team",
      });
    }

    // Delete team
    await Team.findByIdAndDelete(teamId);

    res.status(200).json({
      success: true,
      message: "Team deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
