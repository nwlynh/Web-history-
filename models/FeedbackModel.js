const { all, get, run } = require('../config/database');

async function getAll() {
    return all(
        `SELECT gy.id, gy.user_id, gy.ten, gy.email, gy.loai, gy.noi_dung, gy.sk_id,
                gy.trang_thai, gy.ngay_tao, sk.ten AS ten_su_kien,
                nd.username, nd.ho_ten AS ten_tai_khoan
         FROM gop_y gy
         LEFT JOIN su_kien sk ON gy.sk_id = sk.id
         LEFT JOIN nguoi_dung nd ON gy.user_id = nd.id
         ORDER BY gy.ngay_tao DESC, gy.id DESC`
    );
}

async function getById(id) {
    return get(
        `SELECT gy.id, gy.user_id, gy.ten, gy.email, gy.loai, gy.noi_dung, gy.sk_id,
                gy.trang_thai, gy.ngay_tao, sk.ten AS ten_su_kien,
                nd.username, nd.ho_ten AS ten_tai_khoan
         FROM gop_y gy
         LEFT JOIN su_kien sk ON gy.sk_id = sk.id
         LEFT JOIN nguoi_dung nd ON gy.user_id = nd.id
         WHERE gy.id = ?`,
        [id]
    );
}

async function create(data) {
    const result = await run(
        `INSERT INTO gop_y (user_id, ten, email, loai, noi_dung, sk_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
            data.user_id,
            data.ten || '',
            data.email || '',
            data.loai || 'gop-y',
            data.noi_dung,
            data.sk_id || null,
        ]
    );
    return getById(result.lastID);
}

async function updateStatus(id, status) {
    const result = await run('UPDATE gop_y SET trang_thai = ? WHERE id = ?', [status, id]);
    return result.changes;
}

async function remove(id) {
    const result = await run('DELETE FROM gop_y WHERE id = ?', [id]);
    return result.changes;
}

module.exports = {
    getAll,
    getById,
    create,
    updateStatus,
    delete: remove,
};
