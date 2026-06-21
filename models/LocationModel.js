const { all, get, run } = require('../config/database');

async function getAll(q = '') {
    const search = q.trim();
    if (search) {
        return all(
            'SELECT id, ten, lat, lng, ghi_chu FROM dia_danh WHERE ten LIKE ? ORDER BY ten LIMIT 10',
            [`%${search}%`]
        );
    }
    return all('SELECT id, ten, lat, lng, ghi_chu FROM dia_danh ORDER BY ten LIMIT 50');
}

async function getById(id) {
    return get('SELECT id, ten, lat, lng, ghi_chu FROM dia_danh WHERE id = ?', [id]);
}

async function create(data) {
    const result = await run(
        'INSERT INTO dia_danh (ten, lat, lng, ghi_chu) VALUES (?, ?, ?, ?)',
        [data.ten, data.lat, data.lng, data.ghi_chu || '']
    );
    return getById(result.lastID);
}

async function update(id, data) {
    const result = await run(
        'UPDATE dia_danh SET ten=?, lat=?, lng=?, ghi_chu=? WHERE id=?',
        [data.ten, data.lat, data.lng, data.ghi_chu || '', id]
    );
    return result.changes;
}

async function remove(id) {
    const result = await run('DELETE FROM dia_danh WHERE id = ?', [id]);
    return result.changes;
}

async function remember(name, lat, lng, dbClient = { run }) {
    const cleanName = (name || '').trim();
    const latNum = Number(lat);
    const lngNum = Number(lng);
    if (!cleanName || !Number.isFinite(latNum) || !Number.isFinite(lngNum)) return;

    await dbClient.run('INSERT IGNORE INTO dia_danh (ten, lat, lng) VALUES (?, ?, ?)', [cleanName, latNum, lngNum]);
    await dbClient.run('UPDATE dia_danh SET lat = ?, lng = ? WHERE ten = ?', [latNum, lngNum, cleanName]);
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
    remember,
};
