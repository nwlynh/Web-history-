const bcrypt = require('bcryptjs');
const { all, get, initializeDatabaseConnection, run } = require('../config/database');
const { seedSampleData } = require('./SeedModel');

const EVENT_TYPES = [
    ['quan-su', 'Quân sự', '⚔'],
    ['chinh-tri', 'Chính trị', '🏛'],
    ['ngoai-giao', 'Ngoại giao', '🤝'],
    ['van-hoa-nghe-thuat', 'Văn hóa nghệ thuật', '🎭'],
    ['giao-duc-khoa-cu', 'Giáo dục khoa cử', '📚'],
    ['ton-giao-tin-nguong', 'Tôn giáo tín ngưỡng', '🛕'],
    ['kinh-te-thuong-mai', 'Kinh tế thương mại', '💰'],
    ['phap-luat-hanh-chinh', 'Pháp luật hành chính', '⚖'],
    ['thien-tai-dich-benh', 'Thiên tai dịch bệnh', '🌊'],
    ['xay-dung-kien-truc', 'Xây dựng kiến trúc', '🏗'],
    ['khoa-hoc-ky-thuat', 'Khoa học kỹ thuật', '🔬'],
];

function assertIdentifier(value) {
    if (!/^[A-Za-z0-9_]+$/.test(value)) {
        throw new Error(`Ten dinh danh SQL khong hop le: ${value}`);
    }
}

async function ensureColumns(table, columns) {
    assertIdentifier(table);
    const rows = await all(
        `SELECT COLUMN_NAME AS name
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
        [table]
    );
    const existing = new Set(rows.map((row) => row.name));

    for (const column of columns) {
        if (!existing.has(column.name)) {
            await run(`ALTER TABLE ${table} ADD COLUMN ${column.definition}`);
        }
    }
}

async function ensureIndex(table, indexName, definition, { unique = false } = {}) {
    assertIdentifier(table);
    assertIdentifier(indexName);
    const exists = await get(
        `SELECT 1
         FROM INFORMATION_SCHEMA.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = ?
           AND INDEX_NAME = ?
         LIMIT 1`,
        [table, indexName]
    );
    if (!exists) {
        await run(`CREATE ${unique ? 'UNIQUE ' : ''}INDEX ${indexName} ON ${table} (${definition})`);
    }
}

async function ensureForeignKey(table, constraintName, definition) {
    assertIdentifier(table);
    assertIdentifier(constraintName);
    const exists = await get(
        `SELECT 1
         FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = ?
           AND CONSTRAINT_NAME = ?
           AND CONSTRAINT_TYPE = 'FOREIGN KEY'
         LIMIT 1`,
        [table, constraintName]
    );
    if (!exists) {
        await run(`ALTER TABLE ${table} ADD CONSTRAINT ${constraintName} ${definition}`);
    }
}

async function seedEventTypes() {
    for (const [id, ten, icon] of EVENT_TYPES) {
        await run(
            `INSERT INTO loai_su_kien (id, ten, icon)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE ten = VALUES(ten), icon = VALUES(icon)`,
            [id, ten, icon]
        );
    }
}

async function syncEventTypesFromEvents() {
    await run(`INSERT IGNORE INTO loai_su_kien (id, ten, icon)
        SELECT DISTINCT loai, REPLACE(loai, '-', ' '), ''
        FROM su_kien
        WHERE loai IS NOT NULL AND TRIM(loai) <> ''`);
}

async function syncLocationsFromCurrentData() {
    await run(`INSERT IGNORE INTO dia_danh (ten, lat, lng)
        SELECT DISTINCT vi_tri_mo_ta, lat, lng
        FROM su_kien
        WHERE vi_tri_mo_ta IS NOT NULL
          AND TRIM(vi_tri_mo_ta) <> ''
          AND lat IS NOT NULL
          AND lng IS NOT NULL`);

    await run(`INSERT IGNORE INTO dia_danh (ten, lat, lng)
        SELECT DISTINCT que_quan, lat, lng
        FROM nhan_vat
        WHERE que_quan IS NOT NULL
          AND TRIM(que_quan) <> ''
          AND lat IS NOT NULL
          AND lng IS NOT NULL`);
}

async function seedDefaultAdmin() {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const hoTen = process.env.ADMIN_NAME || 'Quan tri vien';

    const existing = await get('SELECT id FROM nguoi_dung WHERE username = ?', [username]);
    if (existing) return;

    const rounds = Number(process.env.BCRYPT_ROUNDS || 12);
    const passwordHash = await bcrypt.hash(password,
        Number.isInteger(rounds) && rounds >= 10 && rounds <= 14 ? rounds : 12);
    await run(
        `INSERT INTO nguoi_dung (username, password_hash, ho_ten, vai_tro)
         VALUES (?, ?, ?, 'admin')`,
        [username, passwordHash, hoTen]
    );

    console.log(`Da tao tai khoan admin mac dinh: ${username}`);
}

async function syncEventImagesFromCurrentData() {
    await run(
        `INSERT INTO hinh_anh_su_kien (sk_id, duong_dan, alt_text, thu_tu)
         SELECT sk.id, sk.hinh_anh, sk.ten, 0
         FROM su_kien sk
         WHERE sk.hinh_anh IS NOT NULL
           AND TRIM(sk.hinh_anh) <> ''
           AND NOT EXISTS (
               SELECT 1 FROM hinh_anh_su_kien ha
               WHERE ha.sk_id = sk.id AND ha.duong_dan = sk.hinh_anh
           )`
    );
}

async function initializeDatabase() {
    await initializeDatabaseConnection();

    await run(`CREATE TABLE IF NOT EXISTS loai_su_kien (
        id   VARCHAR(80) PRIMARY KEY,
        ten  VARCHAR(160) NOT NULL,
        icon VARCHAR(40) DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await run(`CREATE TABLE IF NOT EXISTS nguoi_dung (
        id            INT AUTO_INCREMENT PRIMARY KEY,
        username      VARCHAR(80) NOT NULL UNIQUE,
        email         VARCHAR(191) NULL,
        password_hash VARCHAR(255) NOT NULL,
        ho_ten        VARCHAR(160) DEFAULT '',
        vai_tro       ENUM('admin', 'editor', 'user') NOT NULL DEFAULT 'user',
        trang_thai    ENUM('active', 'locked') NOT NULL DEFAULT 'active',
        ngay_tao      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ngay_sua      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await ensureColumns('nguoi_dung', [
        { name: 'email', definition: 'email VARCHAR(191) NULL' },
        { name: 'ngay_sua', definition: 'ngay_sua TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' },
    ]);
    await run(
        `ALTER TABLE nguoi_dung
         MODIFY COLUMN vai_tro ENUM('admin', 'editor', 'user') NOT NULL DEFAULT 'user'`
    );

    await run(`CREATE TABLE IF NOT EXISTS su_kien (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        nam_bat_dau  INT NOT NULL,
        nam_ket_thuc INT NULL,
        loai         VARCHAR(80) NOT NULL,
        ten          VARCHAR(255) NOT NULL,
        phu_de       VARCHAR(255) DEFAULT '',
        mo_ta        TEXT NOT NULL,
        ket_qua      TEXT NULL,
        lat          DOUBLE NULL,
        lng          DOUBLE NULL,
        vi_tri_mo_ta VARCHAR(255) DEFAULT '',
        nguon        VARCHAR(500) DEFAULT '',
        hinh_anh     VARCHAR(500) DEFAULT '',
        tags         TEXT NULL,
        trang_thai   ENUM('ban-nhap', 'da-xuat-ban') DEFAULT 'da-xuat-ban',
        ngay_tao     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ngay_sua     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_su_kien_loai FOREIGN KEY (loai) REFERENCES loai_su_kien(id)
            ON UPDATE CASCADE ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await run(`CREATE TABLE IF NOT EXISTS nhan_vat (
        id       INT AUTO_INCREMENT PRIMARY KEY,
        ten      VARCHAR(255) NOT NULL UNIQUE,
        mo_ta    TEXT NULL,
        nam_sinh INT NULL,
        nam_mat  INT NULL,
        que_quan VARCHAR(255) DEFAULT '',
        lat      DOUBLE NULL,
        lng      DOUBLE NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await ensureColumns('nhan_vat', [
        { name: 'que_quan', definition: "que_quan VARCHAR(255) DEFAULT ''" },
        { name: 'lat', definition: 'lat DOUBLE NULL' },
        { name: 'lng', definition: 'lng DOUBLE NULL' },
    ]);

    await ensureColumns('su_kien', [
        { name: 'trang_thai', definition: "trang_thai ENUM('ban-nhap', 'da-xuat-ban') DEFAULT 'da-xuat-ban'" },
    ]);

    await run(`CREATE TABLE IF NOT EXISTS sk_nv (
        sk_id   INT NOT NULL,
        nv_id   INT NOT NULL,
        vai_tro VARCHAR(255) DEFAULT '',
        PRIMARY KEY (sk_id, nv_id),
        CONSTRAINT fk_sk_nv_su_kien FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE CASCADE,
        CONSTRAINT fk_sk_nv_nhan_vat FOREIGN KEY (nv_id) REFERENCES nhan_vat(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await run(`CREATE TABLE IF NOT EXISTS dien_bien_su_kien (
        id        INT AUTO_INCREMENT PRIMARY KEY,
        sk_id     INT NOT NULL,
        thu_tu    INT DEFAULT 0,
        thoi_gian VARCHAR(120) DEFAULT '',
        tieu_de   VARCHAR(255) NOT NULL,
        ket_qua   VARCHAR(120) DEFAULT '',
        ghi_chu   TEXT NULL,
        CONSTRAINT fk_dien_bien_su_kien FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await run(`CREATE TABLE IF NOT EXISTS dia_danh (
        id      INT AUTO_INCREMENT PRIMARY KEY,
        ten     VARCHAR(255) NOT NULL UNIQUE,
        lat     DOUBLE NOT NULL,
        lng     DOUBLE NOT NULL,
        ghi_chu VARCHAR(500) DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await run(`CREATE TABLE IF NOT EXISTS gop_y (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        user_id    INT NULL,
        ten        VARCHAR(120) DEFAULT '',
        email      VARCHAR(191) DEFAULT '',
        loai       ENUM('gop-y', 'bao-loi', 'bo-sung') DEFAULT 'gop-y',
        noi_dung   TEXT NOT NULL,
        sk_id      INT NULL,
        trang_thai ENUM('moi', 'dang-xu-ly', 'da-xu-ly') DEFAULT 'moi',
        ngay_tao   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ngay_sua   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_gop_y_su_kien FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE SET NULL,
        CONSTRAINT fk_gop_y_nguoi_dung FOREIGN KEY (user_id) REFERENCES nguoi_dung(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await ensureColumns('gop_y', [
        { name: 'user_id', definition: 'user_id INT NULL' },
        { name: 'ngay_sua', definition: 'ngay_sua TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' },
    ]);

    await run(`CREATE TABLE IF NOT EXISTS hinh_anh_su_kien (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        sk_id      INT NOT NULL,
        duong_dan  VARCHAR(500) NOT NULL,
        alt_text   VARCHAR(255) DEFAULT '',
        thu_tu     INT DEFAULT 0,
        ngay_tao   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_hinh_anh_su_kien FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

    await seedEventTypes();
    await syncEventTypesFromEvents();
    await ensureIndex('su_kien', 'idx_su_kien_nam', 'nam_bat_dau');
    await ensureIndex('su_kien', 'idx_su_kien_loai', 'loai');
    await ensureIndex('su_kien', 'idx_su_kien_trang_thai', 'trang_thai');
    await ensureIndex('dien_bien_su_kien', 'idx_dien_bien_sk', 'sk_id, thu_tu');
    await ensureIndex('dia_danh', 'idx_dia_danh_ten', 'ten');
    await ensureIndex('nhan_vat', 'idx_nhan_vat_ten', 'ten');
    await ensureIndex('gop_y', 'idx_gop_y_trang_thai', 'trang_thai, ngay_tao');
    await ensureIndex('gop_y', 'idx_gop_y_user', 'user_id');
    await ensureIndex('hinh_anh_su_kien', 'idx_hinh_anh_sk', 'sk_id, thu_tu');
    await ensureIndex('nguoi_dung', 'idx_nguoi_dung_email', 'email', { unique: true });

    await ensureForeignKey(
        'gop_y',
        'fk_gop_y_nguoi_dung',
        'FOREIGN KEY (user_id) REFERENCES nguoi_dung(id) ON DELETE SET NULL'
    );
    await ensureForeignKey(
        'su_kien',
        'fk_su_kien_loai',
        'FOREIGN KEY (loai) REFERENCES loai_su_kien(id) ON UPDATE CASCADE ON DELETE RESTRICT'
    );
    await ensureForeignKey(
        'sk_nv',
        'fk_sk_nv_su_kien',
        'FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE CASCADE'
    );
    await ensureForeignKey(
        'sk_nv',
        'fk_sk_nv_nhan_vat',
        'FOREIGN KEY (nv_id) REFERENCES nhan_vat(id) ON DELETE CASCADE'
    );
    await ensureForeignKey(
        'dien_bien_su_kien',
        'fk_dien_bien_su_kien',
        'FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE CASCADE'
    );
    await ensureForeignKey(
        'gop_y',
        'fk_gop_y_su_kien',
        'FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE SET NULL'
    );
    await ensureForeignKey(
        'hinh_anh_su_kien',
        'fk_hinh_anh_su_kien',
        'FOREIGN KEY (sk_id) REFERENCES su_kien(id) ON DELETE CASCADE'
    );

    await syncLocationsFromCurrentData();
    await syncEventImagesFromCurrentData();
    await seedDefaultAdmin();

    if (process.env.SEED_SAMPLE !== '0') {
        await seedSampleData();
    }
}

module.exports = {
    initializeDatabase,
};
