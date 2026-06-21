const jwt = require('jsonwebtoken');
const AuthModel = require('../models/AuthModel');

function getJwtSecret() {
    return process.env.JWT_SECRET || 'dev-secret-change-me';
}

function signToken(user) {
    return jwt.sign(
        {
            id: user.id,
            username: user.username,
            vai_tro: user.vai_tro,
        },
        getJwtSecret(),
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );
}

function bearerToken(req) {
    const header = req.get('Authorization') || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    return match ? match[1] : '';
}

async function authenticate(req, res, next, { required }) {
    const token = bearerToken(req);
    if (!token) {
        req.user = null;
        if (required) {
            return res.status(401).json({ error: 'Cần đăng nhập để thực hiện thao tác này' });
        }
        return next();
    }

    try {
        const payload = jwt.verify(token, getJwtSecret());
        const user = await AuthModel.getActiveById(payload.id);
        if (!user) {
            if (required) return res.status(401).json({ error: 'Tài khoản không còn hoạt động' });
            req.user = null;
            return next();
        }
        req.user = AuthModel.toPublicUser(user);
        return next();
    } catch {
        req.user = null;
        if (required) {
            return res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
        }
        return next();
    }
}

function requireAuth(req, res, next) {
    return authenticate(req, res, next, { required: true });
}

function optionalAuth(req, res, next) {
    return authenticate(req, res, next, { required: false });
}

function allowRoles(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.vai_tro)) {
            return res.status(403).json({ error: 'Bạn không có quyền thực hiện thao tác này' });
        }
        return next();
    };
}

const requireAdmin = allowRoles('admin');
const requireContentManager = allowRoles('admin', 'editor');

module.exports = {
    signToken,
    requireAuth,
    optionalAuth,
    allowRoles,
    requireAdmin,
    requireContentManager,
};
