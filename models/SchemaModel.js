const { all, run } = require('../config/database');

async function ensureColumns(table, columns) {
    const rows = await all(`PRAGMA table_info(${table})`);
    const existing = new Set(rows.map((row) => row.name));

    for (const column of columns) {
        if (!existing.has(column.name)) {
            await run(`ALTER TABLE ${table} ADD COLUMN ${column.definition}`);
        }
    }
}

async function syncEventTypesFromEvents() {
    await run(`INSERT OR IGNORE INTO loai_su_kien (id, ten, icon)
        SELECT DISTINCT loai, replace(loai, '-', ' '), ''
        FROM su_kien
        WHERE loai IS NOT NULL AND trim(loai) <> ''`);
}

async function syncLocationsFromCurrentData() {
    await run(`INSERT OR IGNORE INTO dia_danh (ten, lat, lng)
        SELECT DISTINCT vi_tri_mo_ta, lat, lng
        FROM su_kien
        WHERE vi_tri_mo_ta IS NOT NULL
          AND trim(vi_tri_mo_ta) <> ''
          AND lat IS NOT NULL
          AND lng IS NOT NULL`);

    await run(`INSERT OR IGNORE INTO dia_danh (ten, lat, lng)
        SELECT DISTINCT que_quan, lat, lng
        FROM nhan_vat
        WHERE que_quan IS NOT NULL
          AND trim(que_quan) <> ''
          AND lat IS NOT NULL
          AND lng IS NOT NULL`);
}

async function initializeDatabase() {
    await run('PRAGMA foreign_keys = ON');

    await run(`CREATE TABLE IF NOT EXISTS su_kien (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        nam_bat_dau  INTEGER NOT NULL,
        nam_ket_thuc INTEGER,
        loai         TEXT    NOT NULL,
        ten          TEXT    NOT NULL,
        phu_de       TEXT    DEFAULT '',
        mo_ta        TEXT    NOT NULL,
        ket_qua      TEXT    DEFAULT '',
        lat          REAL,
        lng          REAL,
        vi_tri_mo_ta TEXT    DEFAULT '',
        nguon        TEXT    DEFAULT '',
        hinh_anh     TEXT    DEFAULT '',
        tags         TEXT    DEFAULT '[]',
        ngay_tao     TEXT    DEFAULT (datetime('now')),
        ngay_sua     TEXT    DEFAULT (datetime('now'))
    )`);

    await run(`CREATE TABLE IF NOT EXISTS nhan_vat (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        ten      TEXT    NOT NULL UNIQUE,
        mo_ta    TEXT    DEFAULT '',
        nam_sinh INTEGER,
        nam_mat  INTEGER,
        que_quan TEXT    DEFAULT '',
        lat      REAL,
        lng      REAL
    )`);

    await ensureColumns('nhan_vat', [
        { name: 'que_quan', definition: "que_quan TEXT DEFAULT ''" },
        { name: 'lat', definition: 'lat REAL' },
        { name: 'lng', definition: 'lng REAL' },
    ]);

    await run(`CREATE TABLE IF NOT EXISTS sk_nv (
        sk_id   INTEGER NOT NULL REFERENCES su_kien(id) ON DELETE CASCADE,
        nv_id   INTEGER NOT NULL REFERENCES nhan_vat(id) ON DELETE CASCADE,
        vai_tro TEXT    DEFAULT '',
        PRIMARY KEY (sk_id, nv_id)
    )`);

    await run(`CREATE TABLE IF NOT EXISTS dien_bien_su_kien (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        sk_id     INTEGER NOT NULL REFERENCES su_kien(id) ON DELETE CASCADE,
        thu_tu    INTEGER DEFAULT 0,
        thoi_gian TEXT    DEFAULT '',
        tieu_de   TEXT    NOT NULL,
        ket_qua   TEXT    DEFAULT '',
        ghi_chu   TEXT    DEFAULT ''
    )`);

    await run(`CREATE TABLE IF NOT EXISTS dia_danh (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        ten     TEXT NOT NULL UNIQUE,
        lat     REAL NOT NULL,
        lng     REAL NOT NULL,
        ghi_chu TEXT DEFAULT ''
    )`);

    await run(`CREATE TABLE IF NOT EXISTS loai_su_kien (
        id   TEXT PRIMARY KEY,
        ten  TEXT NOT NULL,
        icon TEXT DEFAULT ''
    )`);

    await run('CREATE INDEX IF NOT EXISTS idx_nam ON su_kien(nam_bat_dau)');
    await run('CREATE INDEX IF NOT EXISTS idx_dien_bien_sk ON dien_bien_su_kien(sk_id, thu_tu)');
    await run('CREATE INDEX IF NOT EXISTS idx_dia_danh_ten ON dia_danh(ten)');
    await run('CREATE INDEX IF NOT EXISTS idx_nhan_vat_ten ON nhan_vat(ten)');

    await syncEventTypesFromEvents();
    await syncLocationsFromCurrentData();
}

module.exports = {
    initializeDatabase,
};
