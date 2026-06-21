const AuthModel = require('../models/AuthModel');
const { signToken } = require('../middleware/auth');

async function register(req, res) {
    const { username, password, ho_ten, email } = req.body;
    const conflict = await AuthModel.findConflict(username, email || null);
    if (conflict) {
        const field = conflict.username === username ? 'username' : 'email';
        return res.status(409).json({ error: `${field} đã được sử dụng`, field });
    }

    const user = await AuthModel.createUser({ username, password, ho_ten, email });
    return res.status(201).json({
        token: signToken(user),
        user: AuthModel.toPublicUser(user),
    });
}

async function login(req, res) {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    if (!username || !password) {
        return res.status(400).json({ error: 'Thieu ten dang nhap hoac mat khau' });
    }

    const user = await AuthModel.getActiveByUsername(username);
    const ok = await AuthModel.verifyPassword(user, password);
    if (!ok) {
        return res.status(401).json({ error: 'Sai ten dang nhap hoac mat khau' });
    }

    return res.json({
        token: signToken(user),
        user: AuthModel.toPublicUser(user),
    });
}

async function me(req, res) {
    return res.json({ user: req.user });
}

async function logout(req, res) {
    return res.status(204).end();
}

module.exports = {
    register,
    login,
    me,
    logout,
};
