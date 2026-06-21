require('dotenv').config();

const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'ban_do_lich_su';

const baseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    timezone: '+07:00',
};

let pool;

function quoteIdentifier(value) {
    return `\`${String(value).replace(/`/g, '``')}\``;
}

function normalizeResult(result) {
    return {
        lastID: result.insertId,
        changes: result.affectedRows,
        raw: result,
    };
}

function createClient(executor) {
    return {
        async run(sql, params = []) {
            const [result] = await executor.execute(sql, params);
            return normalizeResult(result);
        },

        async get(sql, params = []) {
            const [rows] = await executor.execute(sql, params);
            return rows[0] || null;
        },

        async all(sql, params = []) {
            const [rows] = await executor.execute(sql, params);
            return rows;
        },
    };
}

async function ensureDatabase() {
    const connection = await mysql.createConnection(baseConfig);
    await connection.query(
        `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(DB_NAME)}
         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.end();
}

function getPool() {
    if (!pool) {
        pool = mysql.createPool({
            ...baseConfig,
            database: DB_NAME,
            waitForConnections: true,
            connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
            queueLimit: 0,
            charset: 'utf8mb4',
            dateStrings: true,
        });
    }
    return pool;
}

async function closePool() {
    if (!pool) return;
    const currentPool = pool;
    pool = null;
    await currentPool.end();
}

async function initializeDatabaseConnection() {
    await ensureDatabase();
    await getPool().query('SELECT 1');
    console.log(`Da ket noi MySQL database "${DB_NAME}".`);
}

async function run(sql, params = []) {
    const [result] = await getPool().execute(sql, params);
    return normalizeResult(result);
}

async function get(sql, params = []) {
    const [rows] = await getPool().execute(sql, params);
    return rows[0] || null;
}

async function all(sql, params = []) {
    const [rows] = await getPool().execute(sql, params);
    return rows;
}

async function transaction(callback) {
    const connection = await getPool().getConnection();
    try {
        await connection.beginTransaction();
        const result = await callback(createClient(connection));
        await connection.commit();
        return result;
    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}

module.exports = {
    db: { getPool, closePool },
    initializeDatabaseConnection,
    run,
    get,
    all,
    transaction,
};
