const express = require("express");
const { getConnection } = require("../config/database");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();


// =========================
// APPLY FOR PROJECT
// =========================
router.post("/", authenticateToken, async (req, res) => {
    let connection;

    try {
        const { projectId, coverLetter, proposedBudget } = req.body;

        if (!projectId) {
            return res.status(400).json({
                success: false,
                message: "Project ID is required"
            });
        }

        connection = await getConnection();

        // Check project exists and is open
        const projectResult = await connection.execute(
            `SELECT project_id, status
             FROM projects
             WHERE project_id = :projectId`,
            {
                projectId
            }
        );

        if (projectResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        if (projectResult.rows[0][1] !== "OPEN") {
            return res.status(400).json({
                success: false,
                message: "Project is not open for applications"
            });
        }

        // Check duplicate application
        const existingApplication = await connection.execute(
            `SELECT application_id
             FROM applications
             WHERE project_id = :projectId
             AND freelancer_id = :freelancerId`,
            {
                projectId,
                freelancerId: req.user.userId
            }
        );

        if (existingApplication.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "You already applied for this project"
            });
        }

        // Create application
        await connection.execute(
            `INSERT INTO applications
                (project_id, freelancer_id, cover_letter, proposed_budget)
             VALUES
                (:projectId, :freelancerId, :coverLetter, :proposedBudget)`,
            {
                projectId,
                freelancerId: req.user.userId,
                coverLetter: coverLetter || null,
                proposedBudget:
                    proposedBudget !== undefined
                        ? Number(proposedBudget)
                        : null
            },
            {
                autoCommit: true
            }
        );

        res.status(201).json({
            success: true,
            message: "Application submitted successfully"
        });

    } catch (error) {
        console.error("Apply error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to submit application"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
router.get("/project/:projectId", authenticateToken, async (req, res) => {
    let connection;

    try {
        const projectId = Number(req.params.projectId);

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        connection = await getConnection();

        // Check that this project belongs to logged-in client
        const projectResult = await connection.execute(
            `SELECT project_id
             FROM projects
             WHERE project_id = :projectId
             AND client_id = :clientId`,
            {
                projectId,
                clientId: req.user.userId
            }
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You are not the owner of this project"
            });
        }

        const result = await connection.execute(
            `SELECT
                a.application_id,
                a.project_id,
                a.freelancer_id,
                u.name,
                u.email,
                a.cover_letter,
                a.proposed_budget,
                a.status,
                a.created_at
             FROM applications a
             JOIN users u
               ON a.freelancer_id = u.user_id
             WHERE a.project_id = :projectId
             ORDER BY a.created_at DESC`,
            {
                projectId
            }
        );

        const applications = result.rows.map((application) => ({
            id: application[0],
            projectId: application[1],
            freelancerId: application[2],
            freelancerName: application[3],
            freelancerEmail: application[4],
            coverLetter: application[5],
            proposedBudget: application[6],
            status: application[7],
            createdAt: application[8]
        }));

        res.json({
            success: true,
            applications
        });

    } catch (error) {
        console.error("Get applications error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to get applications"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
router.patch("/:applicationId/status", authenticateToken, async (req, res) => {
    let connection;

    try {
        const applicationId = Number(req.params.applicationId);
        const { status } = req.body;

        if (!["ACCEPTED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be ACCEPTED or REJECTED"
            });
        }

        connection = await getConnection();

        const result = await connection.execute(
            `SELECT a.application_id
             FROM applications a
             JOIN projects p
               ON a.project_id = p.project_id
             WHERE a.application_id = :applicationId
             AND p.client_id = :clientId`,
            {
                applicationId,
                clientId: req.user.userId
            }
        );

        if (result.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this application"
            });
        }

        await connection.execute(
            `UPDATE applications
             SET status = :status,
                 updated_at = CURRENT_TIMESTAMP
             WHERE application_id = :applicationId`,
            {
                status,
                applicationId
            },
            {
                autoCommit: true
            }
        );

        res.json({
            success: true,
            message: `Application ${status.toLowerCase()} successfully`
        });

    } catch (error) {
        console.error("Update application error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update application"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});


module.exports = router;
