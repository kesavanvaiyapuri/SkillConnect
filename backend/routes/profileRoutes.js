const express = require("express");
const { getConnection } = require("../config/database");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticateToken, async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(
            `SELECT user_id, name, email, role, created_at
             FROM users
             WHERE user_id = :userId`,
            {
                userId: req.user.userId
            }
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = result.rows[0];

        res.json({
            success: true,
            user: {
                id: user[0],
                name: user[1],
                email: user[2],
                role: user[3],
                createdAt: user[4]
            }
        });

    } catch (error) {
        console.error("Profile error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to get profile"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});

module.exports = router;
