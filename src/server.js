const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/admin.html'));
});

// Nếu database.sqlite có schema cũ → xoá file rồi chạy lại để áp dụng schema mới
const dbPath = path.join(__dirname, '../database/history_map.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) { 
        console.error('Lỗi kết nối CSDL:', err.message); 
        process.exit(1); 
    }
    console.log('Đã kết nối SQLite:', dbPath);
});

const LOAI_HOP_LE = [
    'quan-su', 'chinh-tri', 'ngoai-giao',
    'van-hoa-nghe-thuat', 'giao-duc-khoa-cu', 'ton-giao-tin-nguong',
    'kinh-te-thuong-mai', 'phap-luat-hanh-chinh', 'thien-tai-dich-benh',
    'xay-dung-kien-truc', 'khoa-hoc-ky-thuat',
];

// ─── Khởi tạo schema ─────────────────────────────────────────
db.serialize(() => {
    db.run('PRAGMA foreign_keys = ON');

    // Bảng sự kiện
    db.run(`CREATE TABLE IF NOT EXISTS su_kien (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        nam_bat_dau  INTEGER NOT NULL,
        nam_ket_thuc INTEGER,                    -- NULL = chỉ 1 năm
        loai         TEXT    NOT NULL,
        ten          TEXT    NOT NULL,
        phu_de       TEXT    DEFAULT '',
        mo_ta        TEXT    NOT NULL,
        ket_qua      TEXT    DEFAULT '',
        lat          REAL,                       -- NULL = không có toạ độ chính xác
        lng          REAL,
        vi_tri_mo_ta TEXT    DEFAULT '',         -- mô tả vị trí bằng chữ
        nguon        TEXT    DEFAULT '',
        hinh_anh     TEXT    DEFAULT '',
        tags         TEXT    DEFAULT '[]',
        ngay_tao     TEXT    DEFAULT (datetime('now')),
        ngay_sua     TEXT    DEFAULT (datetime('now'))
    )`);

    // Bảng nhân vật (dùng chung, tái sử dụng được)
    db.run(`CREATE TABLE IF NOT EXISTS nhan_vat (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        ten      TEXT    NOT NULL UNIQUE,
        mo_ta    TEXT    DEFAULT '',
        nam_sinh INTEGER,
        nam_mat  INTEGER
    )`);

    // Bảng liên kết nhiều-nhiều: 1 sự kiện <-> nhiều nhân vật
    db.run(`CREATE TABLE IF NOT EXISTS sk_nv (
        sk_id   INTEGER NOT NULL REFERENCES su_kien(id) ON DELETE CASCADE,
        nv_id   INTEGER NOT NULL REFERENCES nhan_vat(id) ON DELETE CASCADE,
        vai_tro TEXT    DEFAULT '',
        PRIMARY KEY (sk_id, nv_id)
    )`);

    db.run(`CREATE INDEX IF NOT EXISTS idx_nam ON su_kien(nam_bat_dau)`, (err) => {
        if (err) console.error('Lỗi tạo index:', err.message);
        app.listen(PORT, () => {
            console.log(`\n🚀 Server tại:    http://localhost:${PORT}`);
            console.log(`👉 Bản đồ:        http://localhost:${PORT}/index.html`);
            console.log(`👉 Quản trị:      http://localhost:${PORT}/admin.html\n`);
        });
    });
});

// ─── Validation ───────────────────────────────────────────────
function validate(body) {
    const { nam_bat_dau, loai, ten, mo_ta } = body;
    const err = [];
    if (!nam_bat_dau || isNaN(parseInt(nam_bat_dau))) err.push('nam_bat_dau');
    if (!loai || !LOAI_HOP_LE.includes(loai))         err.push('loai');
    if (!ten  || !ten.trim())                          err.push('ten');
    if (!mo_ta || !mo_ta.trim())                       err.push('mo_ta');
    return err;
}

// ─── Helper: lưu nhân vật liên kết với sự kiện ───────────────
// nvList = [{ten: "Trần Hưng Đạo", vai_tro: "Tổng chỉ huy"}, ...]
function saveNhanVat(skId, nvList, cb) {
    // Xoá liên kết cũ (dùng cho cả thêm mới lẫn cập nhật)
    db.run(`DELETE FROM sk_nv WHERE sk_id = ?`, [skId], (err) => {
        if (err) return cb(err);

        const items = (nvList || []).filter(n => n.ten && n.ten.trim());
        if (items.length === 0) return cb(null);

        let remaining = items.length;
        let done = false;

        items.forEach(({ ten, vai_tro = '' }) => {
            const tenClean   = ten.trim();
            const vaiTroClean = vai_tro.trim();

            // Thêm nhân vật nếu chưa có (IGNORE nếu trùng tên)
            db.run(`INSERT OR IGNORE INTO nhan_vat (ten) VALUES (?)`, [tenClean], (err) => {
                if (err && !done) { done = true; return cb(err); }

                db.get(`SELECT id FROM nhan_vat WHERE ten = ?`, [tenClean], (err, row) => {
                    if (err && !done) { done = true; return cb(err); }

                    db.run(`INSERT INTO sk_nv (sk_id, nv_id, vai_tro) VALUES (?, ?, ?)`,
                        [skId, row.id, vaiTroClean], (err) => {
                            if (err && !done) { done = true; return cb(err); }
                            remaining--;
                            if (remaining === 0 && !done) { done = true; cb(null); }
                        }
                    );
                });
            });
        });
    });
}

// ─── Helper: lấy nhân vật của 1 sự kiện ──────────────────────
function getNhanVat(skId, cb) {
    db.all(
        `SELECT nv.ten, sn.vai_tro
         FROM sk_nv sn JOIN nhan_vat nv ON sn.nv_id = nv.id
         WHERE sn.sk_id = ?`,
        [skId], cb
    );
}

// ─── API: Sự kiện ─────────────────────────────────────────────

// GET tất cả sự kiện (kèm nhân vật)
app.get('/api/events', (req, res) => {
    db.all(`SELECT * FROM su_kien ORDER BY nam_bat_dau ASC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        if (rows.length === 0) return res.json([]);

        let done = 0;
        const results = new Array(rows.length);

        rows.forEach((row, i) => {
            getNhanVat(row.id, (err, nvRows) => {
                results[i] = {
                    ...row,
                    tags: JSON.parse(row.tags || '[]'),
                    nv:   nvRows || [],
                };
                done++;
                if (done === rows.length) res.json(results);
            });
        });
    });
});

// POST thêm sự kiện mới
app.post('/api/events', (req, res) => {
    const errors = validate(req.body);
    if (errors.length) return res.status(400).json({ error: 'Thiếu: ' + errors.join(', ') });

    const {
        nam_bat_dau, nam_ket_thuc = null, loai, ten,
        phu_de = '', mo_ta, ket_qua = '',
        lat = null, lng = null, vi_tri_mo_ta = '',
        nguon = '', hinh_anh = '', nv = [], tags = [],
    } = req.body;

    db.run(
        `INSERT INTO su_kien
         (nam_bat_dau, nam_ket_thuc, loai, ten, phu_de, mo_ta, ket_qua,
          lat, lng, vi_tri_mo_ta, nguon, hinh_anh, tags)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [nam_bat_dau, nam_ket_thuc, loai, ten, phu_de, mo_ta, ket_qua,
         lat, lng, vi_tri_mo_ta, nguon, hinh_anh, JSON.stringify(tags)],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            saveNhanVat(this.lastID, nv, (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ id: this.lastID, message: 'Đã thêm thành công' });
            });
        }
    );
});

// PUT cập nhật sự kiện
app.put('/api/events/:id', (req, res) => {
    const errors = validate(req.body);
    if (errors.length) return res.status(400).json({ error: 'Thiếu: ' + errors.join(', ') });

    const {
        nam_bat_dau, nam_ket_thuc = null, loai, ten,
        phu_de = '', mo_ta, ket_qua = '',
        lat = null, lng = null, vi_tri_mo_ta = '',
        nguon = '', hinh_anh = '', nv = [], tags = [],
    } = req.body;

    db.run(
        `UPDATE su_kien SET
         nam_bat_dau=?, nam_ket_thuc=?, loai=?, ten=?, phu_de=?, mo_ta=?, ket_qua=?,
         lat=?, lng=?, vi_tri_mo_ta=?, nguon=?, hinh_anh=?, tags=?,
         ngay_sua=datetime('now')
         WHERE id=?`,
        [nam_bat_dau, nam_ket_thuc, loai, ten, phu_de, mo_ta, ket_qua,
         lat, lng, vi_tri_mo_ta, nguon, hinh_anh, JSON.stringify(tags), req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Không tìm thấy sự kiện' });
            saveNhanVat(req.params.id, nv, (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Đã cập nhật thành công' });
            });
        }
    );
});

// DELETE xoá sự kiện
app.delete('/api/events/:id', (req, res) => {
    db.run(`DELETE FROM su_kien WHERE id=?`, req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Không tìm thấy sự kiện' });
        res.json({ message: 'Đã xoá thành công' });
    });
});

// ─── API: Nhân vật ────────────────────────────
app.get('/api/nhan-vat', (req, res) => {
    const q = (req.query.q || '').trim();
    const sql = q ? `SELECT * FROM nhan_vat WHERE ten LIKE ? ORDER BY ten`
                  : `SELECT * FROM nhan_vat ORDER BY ten`;
    const params = q ? [`%${q}%`] : [];
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        // Đảm bảo trả về mảng đối tượng
        res.json(rows);
    });
});
