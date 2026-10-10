const { getConnection } = require("./config/database");

async function testDatabase() {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(
            "SELECT 'Database connection successful!' AS MESSAGE FROM dual"
        );

        console.log(result.rows[0][0]);

    } catch (error) {
        console.error("Database connection failed:");
        console.error(error.message);

    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

testDatabase();
