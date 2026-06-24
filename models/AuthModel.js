const bcrypt = require('bcryptjs');
const { get, run, all } = require('../config/database');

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

async function listUsers() {
    return all(
        `SELECT id, username, email, ho_ten, vai_tro, trang_thai, ngay_tao
         FROM nguoi_dung
         ORDER BY id DESC`
    );
}

async function getByIdAny(id) {
    return get(
        `SELECT id, username, email, ho_ten, vai_tro, trang_thai, ngay_tao
         FROM nguoi_dung
         WHERE id = ?`,
        [id]
    );
}

async function findEmailConflict(email, excludeId) {
    if (!email) return null;
    return get(
        `SELECT id FROM nguoi_dung WHERE email = ? AND id != ? LIMIT 1`,
        [email, excludeId]
    );
}

async function adminCreateUser({ username, password, ho_ten, email, vai_tro }) {
    const passwordHash = await bcrypt.hash(password, bcryptRounds());
    const result = await run(
        `INSERT INTO nguoi_dung
         (username, email, password_hash, ho_ten, vai_tro, trang_thai)
         VALUES (?, ?, ?, ?, ?, 'active')`,
        [username, email || null, passwordHash, ho_ten || username, vai_tro || 'user']
    );
    return getByIdAny(result.lastID);
}

async function updateUser(id, { ho_ten, email, vai_tro, trang_thai, password }) {
    const sets = [];
    const params = [];
    if (ho_ten !== undefined) { sets.push('ho_ten = ?'); params.push(ho_ten); }
    if (email !== undefined) { sets.push('email = ?'); params.push(email || null); }
    if (vai_tro !== undefined) { sets.push('vai_tro = ?'); params.push(vai_tro); }
    if (trang_thai !== undefined) { sets.push('trang_thai = ?'); params.push(trang_thai); }
    if (password) {
        const passwordHash = await bcrypt.hash(password, bcryptRounds());
        sets.push('password_hash = ?');
        params.push(passwordHash);
    }
    if (!sets.length) return getByIdAny(id);

    params.push(id);
    await run(`UPDATE nguoi_dung SET ${sets.join(', ')} WHERE id = ?`, params);
    return getByIdAny(id);
}

async function deleteUser(id) {
    const result = await run('DELETE FROM nguoi_dung WHERE id = ?', [id]);
    return result.changes > 0;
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
    listUsers,
    getByIdAny,
    findEmailConflict,
    adminCreateUser,
    updateUser,
    deleteUser,
};
