const { all, get, run, transaction } = require('../config/database');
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

async function getChildren(id) {
    return all(
        `SELECT id, ten, phu_de, nam_bat_dau, nam_ket_thuc, loai
         FROM su_kien WHERE parent_id = ? AND trang_thai = 'da-xuat-ban'
         ORDER BY nam_bat_dau ASC, id ASC`,
        [id]
    );
}

async function buildEvent(row) {
    const [nv, subbattles, loai_info, children] = await Promise.all([
        CharacterModel.getByEventId(row.id),
        SubEventModel.getByEventId(row.id),
        EventTypeModel.getById(row.loai),
        getChildren(row.id),
    ]);

    return {
        ...row,
        tags: parseTags(row.tags),
        nv,
        subbattles,
        loai_info: loai_info || null,
        children,
    };
}

async function getAll(filters = {}) {
    const q = (filters.q || '').trim();
    const loai = (filters.loai || '').trim();
    const publishedOnly = filters.publishedOnly !== false;
    const namTu = filters.nam_tu != null && filters.nam_tu !== '' ? Number(filters.nam_tu) : null;
    const namDen = filters.nam_den != null && filters.nam_den !== '' ? Number(filters.nam_den) : null;

    const conditions = ['parent_id IS NULL'];
    const params = [];

    if (publishedOnly) {
        conditions.push("trang_thai = 'da-xuat-ban'");
    }

    if (loai) {
        conditions.push('loai = ?');
        params.push(loai);
    }

    if (Number.isFinite(namTu)) {
        conditions.push('(nam_ket_thuc IS NULL AND nam_bat_dau >= ? OR nam_ket_thuc >= ?)');
        params.push(namTu, namTu);
    }

    if (Number.isFinite(namDen)) {
        conditions.push('nam_bat_dau <= ?');
        params.push(namDen);
    }

    if (q) {
        const search = `%${q}%`;
        conditions.push('(ten LIKE ? OR mo_ta LIKE ? OR vi_tri_mo_ta LIKE ? OR CAST(nam_bat_dau AS CHAR) LIKE ?)');
        params.push(search, search, search, search);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await all(
        `SELECT * FROM su_kien ${where} ORDER BY nam_bat_dau ASC, id ASC`,
        params
    );

    return Promise.all(rows.map(buildEvent));
}

async function getById(id, { publishedOnly = false } = {}) {
    const row = publishedOnly
        ? await get("SELECT * FROM su_kien WHERE id = ? AND trang_thai = 'da-xuat-ban'", [id])
        : await get('SELECT * FROM su_kien WHERE id = ?', [id]);
    return row ? buildEvent(row) : null;
}

async function create(data) {
    const newId = await transaction(async (dbClient) => {
        const result = await dbClient.run(
            `INSERT INTO su_kien
             (nam_bat_dau, nam_ket_thuc, loai, ten, phu_de, mo_ta, ket_qua,
              lat, lng, vi_tri_mo_ta, nguon, hinh_anh, tags, trang_thai, parent_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
                data.trang_thai === 'ban-nhap' ? 'ban-nhap' : 'da-xuat-ban',
                data.parent_id ?? null,
            ]
        );

        await CharacterModel.replaceForEvent(result.lastID, data.nv, dbClient);
        if (Array.isArray(data.subbattles)) {
            await SubEventModel.replaceForEvent(result.lastID, data.subbattles, dbClient);
        }
        await LocationModel.remember(data.vi_tri_mo_ta || data.phu_de, data.lat, data.lng, dbClient);

        return result.lastID;
    });

    return getById(newId);
}

async function update(id, data) {
    return transaction(async (dbClient) => {
        const result = await dbClient.run(
            `UPDATE su_kien SET
             nam_bat_dau=?, nam_ket_thuc=?, loai=?, ten=?, phu_de=?, mo_ta=?, ket_qua=?,
             lat=?, lng=?, vi_tri_mo_ta=?, nguon=?, hinh_anh=?, tags=?, trang_thai=?, parent_id=?,
             ngay_sua=CURRENT_TIMESTAMP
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
                data.trang_thai === 'ban-nhap' ? 'ban-nhap' : 'da-xuat-ban',
                data.parent_id ?? null,
                id,
            ]
        );

        if (result.changes === 0) {
            return 0;
        }

        await CharacterModel.replaceForEvent(id, data.nv, dbClient);
        if (Array.isArray(data.subbattles)) {
            await SubEventModel.replaceForEvent(id, data.subbattles, dbClient);
        }
        await LocationModel.remember(data.vi_tri_mo_ta || data.phu_de, data.lat, data.lng, dbClient);

        return result.changes;
    });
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
