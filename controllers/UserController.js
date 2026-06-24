const AuthModel = require('../models/AuthModel');

async function list(req, res) {
    const users = await AuthModel.listUsers();
    return res.json(users);
}

async function create(req, res) {
    const { username, password, ho_ten, email, vai_tro } = req.body;
    const conflict = await AuthModel.findConflict(username, email);
    if (conflict) {
        const field = conflict.username === username ? 'username' : 'email';
        return res.status(409).json({ error: `${field} đã được sử dụng`, field });
    }

    const user = await AuthModel.adminCreateUser({ username, password, ho_ten, email, vai_tro });
    return res.status(201).json(user);
}

async function update(req, res) {
    const id = req.params.id;
    const existing = await AuthModel.getByIdAny(id);
    if (!existing) {
        return res.status(404).json({ error: 'Không tìm thấy tài khoản' });
    }

    const { ho_ten, email, vai_tro, trang_thai, password } = req.body;

    if (email) {
        const conflict = await AuthModel.findEmailConflict(email, id);
        if (conflict) {
            return res.status(409).json({ error: 'Email đã được sử dụng', field: 'email' });
        }
    }

    if (req.user.id === id && trang_thai === 'locked') {
        return res.status(400).json({ error: 'Không thể tự khoá tài khoản của chính mình' });
    }
    if (req.user.id === id && vai_tro && vai_tro !== existing.vai_tro) {
        return res.status(400).json({ error: 'Không thể tự thay đổi vai trò của chính mình' });
    }

    const user = await AuthModel.updateUser(id, { ho_ten, email, vai_tro, trang_thai, password });
    return res.json(user);
}

async function remove(req, res) {
    const id = req.params.id;
    if (req.user.id === id) {
        return res.status(400).json({ error: 'Không thể tự xoá tài khoản của chính mình' });
    }

    const existing = await AuthModel.getByIdAny(id);
    if (!existing) {
        return res.status(404).json({ error: 'Không tìm thấy tài khoản' });
    }

    await AuthModel.deleteUser(id);
    return res.status(204).end();
}

module.exports = {
    list,
    create,
    update,
    remove,
};
