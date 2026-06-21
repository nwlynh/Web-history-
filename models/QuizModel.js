const { all, get, run } = require('../config/database');

function cleanText(value) {
    return typeof value === 'string' ? value.trim() : value;
}

async function getAll(filters = {}) {
    const chuDe = (filters.chu_de || '').trim();
    const publishedOnly = filters.publishedOnly !== false;

    const conditions = [];
    const params = [];

    if (publishedOnly) {
        conditions.push("trang_thai = 'da-xuat-ban'");
    }

    if (chuDe) {
        conditions.push('chu_de = ?');
        params.push(chuDe);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    return all(`SELECT * FROM quiz_cau_hoi ${where} ORDER BY de_so ASC, id ASC`, params);
}

async function getById(id) {
    return get('SELECT * FROM quiz_cau_hoi WHERE id = ?', [id]);
}

async function getSets(chuDe = 'nha-tran') {
    return all(
        `SELECT de_so, COUNT(*) AS so_cau
         FROM quiz_cau_hoi
         WHERE trang_thai = 'da-xuat-ban' AND chu_de = ?
         GROUP BY de_so
         ORDER BY de_so ASC`,
        [chuDe]
    );
}

async function getBySet(chuDe, deSo) {
    return all(
        `SELECT id, cau_hoi, dap_an_a, dap_an_b, dap_an_c, dap_an_d
         FROM quiz_cau_hoi
         WHERE trang_thai = 'da-xuat-ban' AND chu_de = ? AND de_so = ?
         ORDER BY id ASC`,
        [chuDe, deSo]
    );
}

async function submitAnswers({ userId, chuDe, deSo, answers }) {
    const questions = await all(
        `SELECT id, dap_an_dung, giai_thich
         FROM quiz_cau_hoi
         WHERE trang_thai = 'da-xuat-ban' AND chu_de = ? AND de_so = ?
         ORDER BY id ASC`,
        [chuDe, deSo]
    );

    let soDung = 0;
    const chiTiet = questions.map((q) => {
        const daChon = answers[q.id] || null;
        const dung = daChon === q.dap_an_dung;
        if (dung) soDung += 1;
        return {
            id: q.id,
            da_chon: daChon,
            dap_an_dung: q.dap_an_dung,
            dung,
            giai_thich: q.giai_thich || '',
        };
    });

    await run(
        `INSERT INTO lich_su_quiz (user_id, chu_de, de_so, tong_cau, so_dung)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, chuDe, deSo, questions.length, soDung]
    );

    return { tong_cau: questions.length, so_dung: soDung, chi_tiet: chiTiet };
}

async function getHistory(userId) {
    return all(
        `SELECT id, chu_de, de_so, tong_cau, so_dung, ngay_lam
         FROM lich_su_quiz
         WHERE user_id = ?
         ORDER BY ngay_lam DESC`,
        [userId]
    );
}

async function create(data) {
    const result = await run(
        `INSERT INTO quiz_cau_hoi
         (chu_de, de_so, cau_hoi, dap_an_a, dap_an_b, dap_an_c, dap_an_d, dap_an_dung, giai_thich, do_kho, sk_id, trang_thai)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            cleanText(data.chu_de) || 'nha-tran',
            Number(data.de_so) || 1,
            cleanText(data.cau_hoi),
            cleanText(data.dap_an_a),
            cleanText(data.dap_an_b),
            cleanText(data.dap_an_c),
            cleanText(data.dap_an_d),
            data.dap_an_dung,
            cleanText(data.giai_thich) || '',
            data.do_kho || 'trung-binh',
            data.sk_id ?? null,
            data.trang_thai === 'ban-nhap' ? 'ban-nhap' : 'da-xuat-ban',
        ]
    );
    return getById(result.lastID);
}

async function update(id, data) {
    const result = await run(
        `UPDATE quiz_cau_hoi SET
         chu_de=?, de_so=?, cau_hoi=?, dap_an_a=?, dap_an_b=?, dap_an_c=?, dap_an_d=?,
         dap_an_dung=?, giai_thich=?, do_kho=?, sk_id=?, trang_thai=?, ngay_sua=CURRENT_TIMESTAMP
         WHERE id=?`,
        [
            cleanText(data.chu_de) || 'nha-tran',
            Number(data.de_so) || 1,
            cleanText(data.cau_hoi),
            cleanText(data.dap_an_a),
            cleanText(data.dap_an_b),
            cleanText(data.dap_an_c),
            cleanText(data.dap_an_d),
            data.dap_an_dung,
            cleanText(data.giai_thich) || '',
            data.do_kho || 'trung-binh',
            data.sk_id ?? null,
            data.trang_thai === 'ban-nhap' ? 'ban-nhap' : 'da-xuat-ban',
            id,
        ]
    );
    return result.changes;
}

async function remove(id) {
    const result = await run('DELETE FROM quiz_cau_hoi WHERE id = ?', [id]);
    return result.changes;
}

module.exports = {
    getAll,
    getById,
    getSets,
    getBySet,
    submitAnswers,
    getHistory,
    create,
    update,
    delete: remove,
};
