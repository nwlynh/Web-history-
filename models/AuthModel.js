const bcrypt = require('bcryptjs');
const { get, run } = require('../config/database');

function bcryptRounds() {
    const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
    return Number.isInteger(rounds) && rounds >= 10 && rounds <= 14 ? rounds : 12;
}

async function getActiveByUsername(username) {
    return get(
        `SELECT id, username, email, password_hash, ho_ten, vai_tro, trang_thai
         FROM nguoi_dung
         WHERE username = ? AND trang_thai = 'active'`,
        [username]
    );
}

async function getActiveById(id) {
    return get(
        `SELECT id, username, email, ho_ten, vai_tro, trang_thai
         FROM nguoi_dung
         WHERE id = ? AND trang_thai = 'active'`,
        [id]
    );
}

async function findConflict(username, email) {
    return get(
        `SELECT id, username, email
         FROM nguoi_dung
         WHERE username = ? OR (? IS NOT NULL AND email = ?)
         LIMIT 1`,
        [username, email, email]
    );
}

async function createUser({ username, password, ho_ten, email }) {
    const passwordHash = await bcrypt.hash(password, bcryptRounds());
    const result = await run(
        `INSERT INTO nguoi_dung
         (username, email, password_hash, ho_ten, vai_tro, trang_thai)
         VALUES (?, ?, ?, ?, 'user', 'active')`,
        [username, email || null, passwordHash, ho_ten || username]
    );
    return getActiveById(result.lastID);
}

async function verifyPassword(user, password) {
    if (!user || !password) return false;
    return bcrypt.compare(password, user.password_hash);
}

function toPublicUser(user) {
    if (!user) return null;
    return {
        id: user.id,
        username: user.username,
        email: user.email || '',
        ho_ten: user.ho_ten,
        vai_tro: user.vai_tro,
        trang_thai: user.trang_thai,
    };
}

module.exports = {
    getActiveByUsername,
    getActiveById,
    findConflict,
    createUser,
    verifyPassword,
    toPublicUser,
};
