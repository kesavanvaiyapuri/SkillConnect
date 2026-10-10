const express = require("express");
const { getConnection } = require("../config/database");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authenticateToken, async (req, res) => {
    let connection;

    try {
        const { title, description, budget } = req.body;

        if (!title || !description || budget === undefined) {
            return res.status(400).json({
                success: false,
                message: "Title, description and budget are required"
            });
        }

        if (Number(budget) < 0) {
            return res.status(400).json({
                success: false,
                message: "Budget cannot be negative"
            });
        }

        connection = await getConnection();

        await connection.execute(
            `INSERT INTO projects
                (client_id, title, description, budget)
             VALUES
                (:clientId, :title, :description, :budget)`,
            {
                clientId: req.user.userId,
                title,
                description,
                budget: Number(budget)
            },
            {
                autoCommit: true
            }
        );

        res.status(201).json({
            success: true,
            message: "Project created successfully"
        });

    } catch (error) {
        console.error("Create project error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create project"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
router.get("/", authenticateToken, async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(
            `SELECT project_id, client_id, title, description, budget, status, created_at
             FROM projects
             ORDER BY created_at DESC`
        );

        const projects = result.rows.map((project) => ({
            id: project[0],
            clientId: project[1],
            title: project[2],
            description: project[3],
            budget: project[4],
            status: project[5],
            createdAt: project[6]
        }));

        res.json({
            success: true,
            projects
        });

    } catch (error) {
        console.error("Get projects error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to get projects"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});
router.get("/:id", authenticateToken, async (req, res) => {
    let connection;

    try {
        const projectId = Number(req.params.id);

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        connection = await getConnection();

        const result = await connection.execute(
            `SELECT project_id, client_id, title, description, budget, status, created_at
             FROM projects
             WHERE project_id = :projectId`,
            {
                projectId
            }
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const project = result.rows[0];

        res.json({
            success: true,
            project: {
                id: project[0],
                clientId: project[1],
                title: project[2],
                description: project[3],
                budget: project[4],
                status: project[5],
                createdAt: project[6]
            }
        });

    } catch (error) {
        console.error("Get project error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to get project"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});


module.exports = router;
