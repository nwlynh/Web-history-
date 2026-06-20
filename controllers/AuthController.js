const AuthModel = require('../models/AuthModel');
const { signToken } = require('../middleware/auth');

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

module.exports = {
    login,
    me,
};
