const { all, get, run } = require('../config/database');

function mapRow(row) {
    if (!row) return null;
    return {
        id: row.id,
        sk_id: row.sk_id,
        thu_tu: row.thu_tu,
        thoi_gian: row.thoi_gian,
        tieu_de: row.tieu_de,
        ket_qua: row.ket_qua,
        ghi_chu: row.ghi_chu,
        date: row.thoi_gian,
        title: row.tieu_de,
        result: row.ket_qua,
        note: row.ghi_chu,
    };
}

async function getAll(eventId = null) {
    if (eventId) {
        const rows = await all(
            `SELECT id, sk_id, thu_tu, thoi_gian, tieu_de, ket_qua, ghi_chu
             FROM dien_bien_su_kien
             WHERE sk_id = ?
             ORDER BY thu_tu ASC, id ASC`,
            [eventId]
        );
        return rows.map(mapRow);
    }

    const rows = await all(
        `SELECT id, sk_id, thu_tu, thoi_gian, tieu_de, ket_qua, ghi_chu
         FROM dien_bien_su_kien
         ORDER BY sk_id ASC, thu_tu ASC, id ASC`
    );
    return rows.map(mapRow);
}

async function getById(id) {
    const row = await get(
        `SELECT id, sk_id, thu_tu, thoi_gian, tieu_de, ket_qua, ghi_chu
         FROM dien_bien_su_kien
         WHERE id = ?`,
        [id]
    );
    return mapRow(row);
}

async function getByEventId(eventId) {
    const rows = await all(
        `SELECT id, sk_id, thu_tu, thoi_gian, tieu_de, ket_qua, ghi_chu
         FROM dien_bien_su_kien
         WHERE sk_id = ?
         ORDER BY thu_tu ASC, id ASC`,
        [eventId]
    );
    return rows.map(mapRow);
}

async function create(data) {
    const result = await run(
        `INSERT INTO dien_bien_su_kien
         (sk_id, thu_tu, thoi_gian, tieu_de, ket_qua, ghi_chu)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
            data.sk_id,
            data.thu_tu || 0,
            data.thoi_gian || data.date || '',
            data.tieu_de || data.title,
            data.ket_qua || data.result || '',
            data.ghi_chu || data.note || '',
        ]
    );
    return getById(result.lastID);
}

async function update(id, data) {
    const result = await run(
        `UPDATE dien_bien_su_kien
         SET sk_id=?, thu_tu=?, thoi_gian=?, tieu_de=?, ket_qua=?, ghi_chu=?
         WHERE id=?`,
        [
            data.sk_id,
            data.thu_tu || 0,
            data.thoi_gian || data.date || '',
            data.tieu_de || data.title,
            data.ket_qua || data.result || '',
            data.ghi_chu || data.note || '',
            id,
        ]
    );
    return result.changes;
}

async function remove(id) {
    const result = await run('DELETE FROM dien_bien_su_kien WHERE id = ?', [id]);
    return result.changes;
}

async function replaceForEvent(eventId, subEvents, dbClient = { run }) {
    await dbClient.run('DELETE FROM dien_bien_su_kien WHERE sk_id = ?', [eventId]);

    const items = (subEvents || []).filter((item) => item.title && item.title.trim());
    for (const [index, item] of items.entries()) {
        await dbClient.run(
            `INSERT INTO dien_bien_su_kien
             (sk_id, thu_tu, thoi_gian, tieu_de, ket_qua, ghi_chu)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                eventId,
                index + 1,
                (item.date || item.thoi_gian || '').trim(),
                item.title.trim(),
                (item.result || item.ket_qua || '').trim(),
                (item.note || item.ghi_chu || '').trim(),
            ]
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
