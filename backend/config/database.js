const oracledb = require("oracledb");

const dbConfig = {
    user: "skillconnect",
    password: "Vasan@12345",
    connectString: "localhost:1521/XEPDB1"
};

async function getConnection() {
    return await oracledb.getConnection(dbConfig);
}

module.exports = {
    getConnection
};
