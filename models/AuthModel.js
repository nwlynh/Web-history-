const bcrypt = require('bcryptjs');
const { get } = require('../config/database');

async function getActiveByUsername(username) {
    return get(
        `SELECT id, username, password_hash, ho_ten, vai_tro, trang_thai
         FROM nguoi_dung
         WHERE username = ? AND trang_thai = 'active'`,
        [username]
    );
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
        ho_ten: user.ho_ten,
        vai_tro: user.vai_tro,
    };
}

module.exports = {
    getActiveByUsername,
    verifyPassword,
    toPublicUser,
};
