const { all, get, run } = require('../config/database');
const CharacterModel = require('./CharacterModel');
const EventTypeModel = require('./EventTypeModel');
const LocationModel = require('./LocationModel');
const SubEventModel = require('./SubEventModel');

function parseTags(value) {
    try {
        const parsed = JSON.parse(value || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function normalizeTags(tags) {
    return Array.isArray(tags) ? tags.filter((tag) => typeof tag === 'string' && tag.trim()) : [];
}

function cleanText(value) {
    return typeof value === 'string' ? value.trim() : value;
}

async function buildEvent(row) {
    const [nv, subbattles, loai_info] = await Promise.all([
        CharacterModel.getByEventId(row.id),
        SubEventModel.getByEventId(row.id),
        EventTypeModel.getById(row.loai),
    ]);

    return {
        ...row,
        tags: parseTags(row.tags),
        nv,
        subbattles,
        loai_info: loai_info || null,
    };
}

async function getAll(filters = {}) {
    const q = (filters.q || '').trim();
    const loai = (filters.loai || '').trim();
    let rows;

    if (q && loai) {
        const search = `%${q}%`;
        rows = await all(
            `SELECT * FROM su_kien
             WHERE loai = ?
               AND (ten LIKE ? OR mo_ta LIKE ? OR vi_tri_mo_ta LIKE ? OR CAST(nam_bat_dau AS TEXT) LIKE ?)
             ORDER BY nam_bat_dau ASC, id ASC`,
            [loai, search, search, search, search]
        );
    } else if (q) {
        const search = `%${q}%`;
        rows = await all(
            `SELECT * FROM su_kien
             WHERE ten LIKE ? OR mo_ta LIKE ? OR vi_tri_mo_ta LIKE ? OR CAST(nam_bat_dau AS TEXT) LIKE ?
             ORDER BY nam_bat_dau ASC, id ASC`,
            [search, search, search, search]
        );
    } else if (loai) {
        rows = await all(
            'SELECT * FROM su_kien WHERE loai = ? ORDER BY nam_bat_dau ASC, id ASC',
            [loai]
        );
    } else {
        rows = await all('SELECT * FROM su_kien ORDER BY nam_bat_dau ASC, id ASC');
    }

    return Promise.all(rows.map(buildEvent));
}

async function getById(id) {
    const row = await get('SELECT * FROM su_kien WHERE id = ?', [id]);
    return row ? buildEvent(row) : null;
}

async function create(data) {
    await run('BEGIN TRANSACTION');
    try {
        const result = await run(
            `INSERT INTO su_kien
             (nam_bat_dau, nam_ket_thuc, loai, ten, phu_de, mo_ta, ket_qua,
              lat, lng, vi_tri_mo_ta, nguon, hinh_anh, tags)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                data.nam_bat_dau,
                data.nam_ket_thuc ?? null,
                cleanText(data.loai),
                cleanText(data.ten),
                cleanText(data.phu_de) || '',
                cleanText(data.mo_ta),
                cleanText(data.ket_qua) || '',
                data.lat ?? null,
                data.lng ?? null,
                cleanText(data.vi_tri_mo_ta) || '',
                cleanText(data.nguon) || '',
                cleanText(data.hinh_anh) || '',
                JSON.stringify(normalizeTags(data.tags)),
            ]
        );

        await CharacterModel.replaceForEvent(result.lastID, data.nv);
        if (Array.isArray(data.subbattles)) {
            await SubEventModel.replaceForEvent(result.lastID, data.subbattles);
        }
        await LocationModel.remember(data.vi_tri_mo_ta || data.phu_de, data.lat, data.lng);
        await run('COMMIT');

        return getById(result.lastID);
    } catch (err) {
        await run('ROLLBACK');
        throw err;
    }
}

async function update(id, data) {
    await run('BEGIN TRANSACTION');
    try {
        const result = await run(
            `UPDATE su_kien SET
             nam_bat_dau=?, nam_ket_thuc=?, loai=?, ten=?, phu_de=?, mo_ta=?, ket_qua=?,
             lat=?, lng=?, vi_tri_mo_ta=?, nguon=?, hinh_anh=?, tags=?,
             ngay_sua=datetime('now')
             WHERE id=?`,
            [
                data.nam_bat_dau,
                data.nam_ket_thuc ?? null,
                cleanText(data.loai),
                cleanText(data.ten),
                cleanText(data.phu_de) || '',
                cleanText(data.mo_ta),
                cleanText(data.ket_qua) || '',
                data.lat ?? null,
                data.lng ?? null,
                cleanText(data.vi_tri_mo_ta) || '',
                cleanText(data.nguon) || '',
                cleanText(data.hinh_anh) || '',
                JSON.stringify(normalizeTags(data.tags)),
                id,
            ]
        );

        if (result.changes === 0) {
            await run('ROLLBACK');
            return 0;
        }

        await CharacterModel.replaceForEvent(id, data.nv);
        if (Array.isArray(data.subbattles)) {
            await SubEventModel.replaceForEvent(id, data.subbattles);
        }
        await LocationModel.remember(data.vi_tri_mo_ta || data.phu_de, data.lat, data.lng);
        await run('COMMIT');

        return result.changes;
    } catch (err) {
        await run('ROLLBACK');
        throw err;
    }
}

async function remove(id) {
    const result = await run('DELETE FROM su_kien WHERE id = ?', [id]);
    return result.changes;
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
};
