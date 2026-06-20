const jwt = require('jsonwebtoken');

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

function requireAuth(req, res, next) {
    const header = req.get('Authorization') || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match) {
        return res.status(401).json({ error: 'Can dang nhap de thuc hien thao tac nay' });
    }

    try {
        req.user = jwt.verify(match[1], getJwtSecret());
        return next();
    } catch {
        return res.status(401).json({ error: 'Phien dang nhap khong hop le hoac da het han' });
    }
}

function optionalAuth(req, res, next) {
    const header = req.get('Authorization') || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (match) {
        try {
            req.user = jwt.verify(match[1], getJwtSecret());
        } catch {
            req.user = null;
        }
    }
    return next();
}

function requireAdmin(req, res, next) {
    if (!req.user || req.user.vai_tro !== 'admin') {
        return res.status(403).json({ error: 'Can quyen quan tri vien' });
    }
    return next();
}

module.exports = {
    signToken,
    requireAuth,
    optionalAuth,
    requireAdmin,
};
