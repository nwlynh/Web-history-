const { all, get, run } = require('../config/database');

async function getAll(eventId = null) {
    if (eventId) {
        return all(
            `SELECT id, sk_id, duong_dan, alt_text, thu_tu, ngay_tao
             FROM hinh_anh_su_kien
             WHERE sk_id = ?
             ORDER BY thu_tu ASC, id ASC`,
            [eventId]
        );
    }
    return all(
        `SELECT id, sk_id, duong_dan, alt_text, thu_tu, ngay_tao
         FROM hinh_anh_su_kien
         ORDER BY sk_id ASC, thu_tu ASC, id ASC`
    );
}

async function getById(id) {
    return get(
        `SELECT id, sk_id, duong_dan, alt_text, thu_tu, ngay_tao
         FROM hinh_anh_su_kien WHERE id = ?`,
        [id]
    );
}

async function create(data) {
    const result = await run(
        `INSERT INTO hinh_anh_su_kien (sk_id, duong_dan, alt_text, thu_tu)
         VALUES (?, ?, ?, ?)`,
        [data.sk_id, data.duong_dan, data.alt_text || '', data.thu_tu || 0]
    );
    return getById(result.lastID);
}

async function update(id, data) {
    const result = await run(
        `UPDATE hinh_anh_su_kien
         SET sk_id=?, duong_dan=?, alt_text=?, thu_tu=?
         WHERE id=?`,
        [data.sk_id, data.duong_dan, data.alt_text || '', data.thu_tu || 0, id]
    );
    return result.changes;
}

async function remove(id) {
    const result = await run('DELETE FROM hinh_anh_su_kien WHERE id = ?', [id]);
    return result.changes;
}

async function syncCoverForEvent(eventId, imagePath, altText, dbClient = { run, get }) {
    const cover = await dbClient.get(
        `SELECT id FROM hinh_anh_su_kien
         WHERE sk_id = ? AND thu_tu = 0
         ORDER BY id ASC LIMIT 1`,
        [eventId]
    );
    const cleanPath = String(imagePath || '').trim();
    if (!cleanPath) {
        if (cover) await dbClient.run('DELETE FROM hinh_anh_su_kien WHERE id = ?', [cover.id]);
        return;
    }
    if (cover) {
        await dbClient.run(
            'UPDATE hinh_anh_su_kien SET duong_dan=?, alt_text=? WHERE id=?',
            [cleanPath, String(altText || '').trim(), cover.id]
        );
        return;
    }
    await dbClient.run(
        `INSERT INTO hinh_anh_su_kien (sk_id, duong_dan, alt_text, thu_tu)
         VALUES (?, ?, ?, 0)`,
        [eventId, cleanPath, String(altText || '').trim()]
    );
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
    syncCoverForEvent,
};
