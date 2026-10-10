require("dotenv").config();

const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { getConnection } = require("../config/database");

const router = express.Router();


// =========================
// REGISTER
// =========================
router.post("/register", async (req, res) => {
    let connection;

    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        const userRole = role || "FREELANCER";

        const hashedPassword = await bcrypt.hash(password, 10);

        connection = await getConnection();

        await connection.execute(
            `INSERT INTO users (name, email, password, role)
             VALUES (:name, :email, :password, :role)`,
            {
                name,
                email,
                password: hashedPassword,
                role: userRole
            },
            {
                autoCommit: true
            }
        );

        res.status(201).json({
            success: true,
            message: "User registered successfully"
        });

    } catch (error) {
        console.error("Register error:", error);

        if (error.errorNum === 1) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});


// =========================
// LOGIN
// =========================
router.post("/login", async (req, res) => {
    let connection;

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        connection = await getConnection();

        const result = await connection.execute(
            `SELECT user_id, name, email, password, role
             FROM users
             WHERE email = :email`,
            { email }
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user[3]
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user[0],
                email: user[2],
                role: user[4]
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "30d"
            }
        );

        res.json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user[0],
                name: user[1],
                email: user[2],
                role: user[4]
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });

    } finally {
        if (connection) {
            await connection.close();
        }
    }
});


module.exports = router;
