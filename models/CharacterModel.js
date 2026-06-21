const { all, get, run } = require('../config/database');

async function getAll(q = '') {
    const search = q.trim();
    if (search) {
        return all('SELECT * FROM nhan_vat WHERE ten LIKE ? ORDER BY ten LIMIT 20', [`%${search}%`]);
    }
    return all('SELECT * FROM nhan_vat ORDER BY ten');
}

async function getById(id) {
    return get('SELECT * FROM nhan_vat WHERE id = ?', [id]);
}

async function getByEventId(eventId) {
    return all(
        `SELECT nv.id, nv.ten, sn.vai_tro, nv.mo_ta, nv.nam_sinh, nv.nam_mat,
                nv.que_quan, nv.lat, nv.lng, nv.icon
         FROM sk_nv sn JOIN nhan_vat nv ON sn.nv_id = nv.id
         WHERE sn.sk_id = ?
         ORDER BY nv.ten`,
        [eventId]
    );
}

async function create(data) {
    const result = await run(
        `INSERT INTO nhan_vat (ten, mo_ta, nam_sinh, nam_mat, que_quan, lat, lng, icon)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            data.ten,
            data.mo_ta || '',
            data.nam_sinh ?? null,
            data.nam_mat ?? null,
            data.que_quan || '',
            data.lat ?? null,
            data.lng ?? null,
            data.icon || '',
        ]
    );
    return getById(result.lastID);
}

async function update(id, data) {
    const result = await run(
        `UPDATE nhan_vat SET
         ten=?, mo_ta=?, nam_sinh=?, nam_mat=?, que_quan=?, lat=?, lng=?, icon=?
         WHERE id=?`,
        [
            data.ten,
            data.mo_ta || '',
            data.nam_sinh ?? null,
            data.nam_mat ?? null,
            data.que_quan || '',
            data.lat ?? null,
            data.lng ?? null,
            data.icon || '',
            id,
        ]
    );
    return result.changes;
}

async function remove(id) {
    const result = await run('DELETE FROM nhan_vat WHERE id = ?', [id]);
    return result.changes;
}

async function replaceForEvent(eventId, characterList, dbClient = { run, get }) {
    await dbClient.run('DELETE FROM sk_nv WHERE sk_id = ?', [eventId]);

    const items = (characterList || []).filter((item) => item.ten && item.ten.trim());
    const seen = new Set();

    for (const item of items) {
        const name = item.ten.trim();
        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);

        await dbClient.run('INSERT IGNORE INTO nhan_vat (ten) VALUES (?)', [name]);
        const character = await dbClient.get('SELECT id FROM nhan_vat WHERE ten = ?', [name]);
        if (!character) continue;

        await dbClient.run(
            'INSERT INTO sk_nv (sk_id, nv_id, vai_tro) VALUES (?, ?, ?)',
            [eventId, character.id, (item.vai_tro || '').trim()]
        );
    }
}

module.exports = {
    getAll,
    getById,
    getByEventId,
    create,
    update,
    delete: remove,
    replaceForEvent,
};
