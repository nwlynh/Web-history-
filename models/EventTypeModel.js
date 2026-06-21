const { all, get, run } = require('../config/database');

async function getAll() {
    return all('SELECT id, ten, icon FROM loai_su_kien ORDER BY ten');
}

async function getById(id) {
    return get('SELECT id, ten, icon FROM loai_su_kien WHERE id = ?', [id]);
}

async function create(data) {
    await run(
        'INSERT INTO loai_su_kien (id, ten, icon) VALUES (?, ?, ?)',
        [data.id, data.ten, data.icon || '']
    );
    return getById(data.id);
}

async function update(id, data) {
    const result = await run(
        'UPDATE loai_su_kien SET ten=?, icon=? WHERE id=?',
        [data.ten, data.icon || '', id]
    );
    return result.changes;
}

async function remove(id) {
    const result = await run('DELETE FROM loai_su_kien WHERE id = ?', [id]);
    return result.changes;
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
};
