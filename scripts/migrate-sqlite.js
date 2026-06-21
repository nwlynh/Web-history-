#!/usr/bin/env node
/**
 * Chuyển dữ liệu SQLite cũ sang MySQL.
 *
 * Mặc định đọc database/history_map_backup.sqlite. Có thể truyền đường dẫn khác:
 *   node scripts/migrate-sqlite.js path/to/database.sqlite
 *
 * Script dùng upsert theo khóa chính/khóa duy nhất nên có thể chạy lại. Nên chạy
 * trên database MySQL trống để tránh xung đột ID với dữ liệu đã nhập thủ công.
 */
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

process.env.SEED_SAMPLE = '0';

const { db, transaction } = require('../config/database');
const { initializeDatabase } = require('../models/SchemaModel');

const defaultBackup = path.join(__dirname, '..', 'database', 'history_map_backup.sqlite');
const legacyRootFile = path.join(__dirname, '..', 'database.sqlite');
const suppliedPath = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
const sqlitePath = path.resolve(suppliedPath || (fs.existsSync(defaultBackup) ? defaultBackup : legacyRootFile));

function openSqlite(filename) {
    const sqlite3 = require('sqlite3').verbose();
    return new Promise((resolve, reject) => {
        const database = new sqlite3.Database(filename, sqlite3.OPEN_READONLY, (err) => {
            if (err) reject(err);
            else resolve(database);
        });
    });
}

function sqliteAll(database, sql, params = []) {
    return new Promise((resolve, reject) => {
        database.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function closeSqlite(database) {
    return new Promise((resolve, reject) => {
        database.close((err) => (err ? reject(err) : resolve()));
    });
}

function sqliteIdentifier(value) {
    return `"${String(value).replace(/"/g, '""')}"`;
}

function text(value, fallback = '') {
    return value === undefined || value === null ? fallback : String(value);
}

function nullableNumber(value) {
    if (value === undefined || value === null || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

function normalizeTags(value) {
    if (Array.isArray(value)) return value;
    try {
        const parsed = JSON.parse(value || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return text(value).split(',').map((item) => item.trim()).filter(Boolean);
    }
}

function typeLabel(id) {
    return text(id)
        .split('-')
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function validRole(value) {
    return ['admin', 'editor', 'user'].includes(value) ? value : 'user';
}

function validUserStatus(value) {
    return ['active', 'locked'].includes(value) ? value : 'active';
}

function validFeedbackType(value) {
    return ['gop-y', 'bao-loi', 'bo-sung'].includes(value) ? value : 'gop-y';
}

function validFeedbackStatus(value) {
    return ['moi', 'dang-xu-ly', 'da-xu-ly'].includes(value) ? value : 'moi';
}

async function readTable(database, tableNames, table) {
    if (!tableNames.has(table)) return [];
    return sqliteAll(database, `SELECT * FROM ${sqliteIdentifier(table)}`);
}

async function passwordHashFromLegacy(row) {
    const storedHash = text(row.password_hash || row.mat_khau_hash);
    if (/^\$2[aby]\$/.test(storedHash)) return storedHash;

    const plainPassword = text(row.password || row.mat_khau || storedHash);
    if (!plainPassword) return null;
    return bcrypt.hash(plainPassword, 10);
}

async function migrate(database, tableNames) {
    const source = {
        eventTypes: await readTable(database, tableNames, 'loai_su_kien'),
        events: await readTable(database, tableNames, 'su_kien'),
        characters: await readTable(database, tableNames, 'nhan_vat'),
        eventCharacters: await readTable(database, tableNames, 'sk_nv'),
        subEvents: await readTable(database, tableNames, 'dien_bien_su_kien'),
        locations: await readTable(database, tableNames, 'dia_danh'),
        users: await readTable(database, tableNames, 'nguoi_dung'),
        feedback: await readTable(database, tableNames, 'gop_y'),
        images: await readTable(database, tableNames, 'hinh_anh_su_kien'),
    };

    const summary = Object.fromEntries(
        Object.entries(source).map(([name, rows]) => [name, rows.length])
    );

    await transaction(async (mysql) => {
        const eventTypeMap = new Map();
        for (const row of source.eventTypes) {
            const id = text(row.id).trim();
            if (id) eventTypeMap.set(id, { ten: text(row.ten, typeLabel(id)), icon: text(row.icon) });
        }
        for (const event of source.events) {
            const id = text(event.loai).trim();
            if (id && !eventTypeMap.has(id)) eventTypeMap.set(id, { ten: typeLabel(id), icon: '' });
        }
        for (const [id, item] of eventTypeMap) {
            await mysql.run(
                `INSERT INTO loai_su_kien (id, ten, icon) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE ten=VALUES(ten), icon=VALUES(icon)`,
                [id, item.ten, item.icon]
            );
        }

        const characterIdMap = new Map();
        for (const row of source.characters) {
            const legacyId = Number(row.id);
            const name = text(row.ten).trim();
            if (!Number.isInteger(legacyId) || !name) continue;

            await mysql.run(
                `INSERT INTO nhan_vat (id, ten, mo_ta, nam_sinh, nam_mat, que_quan, lat, lng)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE ten=VALUES(ten), mo_ta=VALUES(mo_ta),
                    nam_sinh=VALUES(nam_sinh), nam_mat=VALUES(nam_mat),
                    que_quan=VALUES(que_quan), lat=VALUES(lat), lng=VALUES(lng)`,
                [legacyId, name, text(row.mo_ta), nullableNumber(row.nam_sinh),
                    nullableNumber(row.nam_mat), text(row.que_quan),
                    nullableNumber(row.lat), nullableNumber(row.lng)]
            );
            const saved = await mysql.get('SELECT id FROM nhan_vat WHERE ten = ?', [name]);
            if (saved) characterIdMap.set(legacyId, saved.id);
        }

        for (const row of source.events) {
            const id = Number(row.id);
            const startYear = nullableNumber(row.nam_bat_dau);
            const eventType = text(row.loai).trim();
            const name = text(row.ten).trim();
            if (!Number.isInteger(id) || startYear === null || !eventType || !name) continue;

            await mysql.run(
                `INSERT INTO su_kien
                 (id, nam_bat_dau, nam_ket_thuc, loai, ten, phu_de, mo_ta, ket_qua,
                  lat, lng, vi_tri_mo_ta, nguon, hinh_anh, tags, trang_thai, ngay_tao, ngay_sua)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
                         COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP))
                 ON DUPLICATE KEY UPDATE nam_bat_dau=VALUES(nam_bat_dau),
                    nam_ket_thuc=VALUES(nam_ket_thuc), loai=VALUES(loai), ten=VALUES(ten),
                    phu_de=VALUES(phu_de), mo_ta=VALUES(mo_ta), ket_qua=VALUES(ket_qua),
                    lat=VALUES(lat), lng=VALUES(lng), vi_tri_mo_ta=VALUES(vi_tri_mo_ta),
                    nguon=VALUES(nguon), hinh_anh=VALUES(hinh_anh), tags=VALUES(tags),
                    trang_thai=VALUES(trang_thai), ngay_tao=VALUES(ngay_tao), ngay_sua=VALUES(ngay_sua)`,
                [id, startYear, nullableNumber(row.nam_ket_thuc), eventType, name,
                    text(row.phu_de), text(row.mo_ta), text(row.ket_qua),
                    nullableNumber(row.lat), nullableNumber(row.lng), text(row.vi_tri_mo_ta),
                    text(row.nguon), text(row.hinh_anh), JSON.stringify(normalizeTags(row.tags)),
                    row.trang_thai === 'ban-nhap' ? 'ban-nhap' : 'da-xuat-ban',
                    row.ngay_tao || null, row.ngay_sua || null]
            );
        }

        for (const row of source.events) {
            const eventId = Number(row.id);
            if (!Number.isInteger(eventId)) continue;
            await mysql.run('DELETE FROM sk_nv WHERE sk_id = ?', [eventId]);
            await mysql.run('DELETE FROM dien_bien_su_kien WHERE sk_id = ?', [eventId]);
            await mysql.run('DELETE FROM hinh_anh_su_kien WHERE sk_id = ?', [eventId]);
        }

        for (const row of source.eventCharacters) {
            const eventId = Number(row.sk_id);
            const characterId = characterIdMap.get(Number(row.nv_id));
            if (!Number.isInteger(eventId) || !Number.isInteger(characterId)) continue;
            await mysql.run(
                `INSERT INTO sk_nv (sk_id, nv_id, vai_tro) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE vai_tro=VALUES(vai_tro)`,
                [eventId, characterId, text(row.vai_tro)]
            );
        }

        for (const row of source.subEvents) {
            const id = Number(row.id);
            const eventId = Number(row.sk_id);
            const title = text(row.tieu_de || row.title).trim();
            if (!Number.isInteger(id) || !Number.isInteger(eventId) || !title) continue;
            await mysql.run(
                `INSERT INTO dien_bien_su_kien
                 (id, sk_id, thu_tu, thoi_gian, tieu_de, ket_qua, ghi_chu)
                 VALUES (?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE sk_id=VALUES(sk_id), thu_tu=VALUES(thu_tu),
                    thoi_gian=VALUES(thoi_gian), tieu_de=VALUES(tieu_de),
                    ket_qua=VALUES(ket_qua), ghi_chu=VALUES(ghi_chu)`,
                [id, eventId, nullableNumber(row.thu_tu) || 0, text(row.thoi_gian || row.date),
                    title, text(row.ket_qua || row.result), text(row.ghi_chu || row.note)]
            );
        }

        for (const row of source.locations) {
            const id = Number(row.id);
            const name = text(row.ten).trim();
            const lat = nullableNumber(row.lat);
            const lng = nullableNumber(row.lng);
            if (!Number.isInteger(id) || !name || lat === null || lng === null) continue;
            await mysql.run(
                `INSERT INTO dia_danh (id, ten, lat, lng, ghi_chu) VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE ten=VALUES(ten), lat=VALUES(lat),
                    lng=VALUES(lng), ghi_chu=VALUES(ghi_chu)`,
                [id, name, lat, lng, text(row.ghi_chu)]
            );
        }

        for (const row of [...source.events, ...source.characters]) {
            const name = text(row.vi_tri_mo_ta || row.que_quan).trim();
            const lat = nullableNumber(row.lat);
            const lng = nullableNumber(row.lng);
            if (!name || lat === null || lng === null) continue;
            await mysql.run(
                `INSERT INTO dia_danh (ten, lat, lng) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE lat=VALUES(lat), lng=VALUES(lng)`,
                [name, lat, lng]
            );
        }

        const userIdMap = new Map();
        for (const row of source.users) {
            const legacyId = Number(row.id);
            const username = text(row.username || row.ten_dang_nhap).trim();
            const passwordHash = await passwordHashFromLegacy(row);
            if (!Number.isInteger(legacyId) || !username || !passwordHash) continue;
            const email = text(row.email).trim().toLowerCase() || null;

            await mysql.run(
                `INSERT INTO nguoi_dung
                 (id, username, email, password_hash, ho_ten, vai_tro, trang_thai)
                 VALUES (?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE email=VALUES(email), password_hash=VALUES(password_hash),
                    ho_ten=VALUES(ho_ten), vai_tro=VALUES(vai_tro), trang_thai=VALUES(trang_thai)`,
                [legacyId, username, email, passwordHash, text(row.ho_ten || row.ten),
                    validRole(row.vai_tro), validUserStatus(row.trang_thai)]
            );
            const saved = await mysql.get('SELECT id FROM nguoi_dung WHERE username = ?', [username]);
            if (saved) userIdMap.set(legacyId, saved.id);
        }

        for (const row of source.feedback) {
            const id = Number(row.id);
            if (!Number.isInteger(id) || !text(row.noi_dung).trim()) continue;
            const legacyUserId = nullableNumber(row.user_id);
            const mappedUserId = legacyUserId === null ? null : (userIdMap.get(legacyUserId) || legacyUserId);
            const existingUser = mappedUserId === null
                ? null
                : await mysql.get('SELECT id FROM nguoi_dung WHERE id = ?', [mappedUserId]);
            const userId = existingUser ? existingUser.id : null;
            await mysql.run(
                `INSERT INTO gop_y
                 (id, user_id, ten, email, loai, noi_dung, sk_id, trang_thai, ngay_tao)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP))
                 ON DUPLICATE KEY UPDATE user_id=VALUES(user_id), ten=VALUES(ten),
                    email=VALUES(email), loai=VALUES(loai), noi_dung=VALUES(noi_dung),
                    sk_id=VALUES(sk_id), trang_thai=VALUES(trang_thai), ngay_tao=VALUES(ngay_tao)`,
                [id, userId, text(row.ten), text(row.email), validFeedbackType(row.loai),
                    text(row.noi_dung), nullableNumber(row.sk_id), validFeedbackStatus(row.trang_thai),
                    row.ngay_tao || null]
            );
        }

        for (const row of source.images) {
            const id = Number(row.id);
            const eventId = Number(row.sk_id);
            const imagePath = text(row.duong_dan || row.path || row.url).trim();
            if (!Number.isInteger(id) || !Number.isInteger(eventId) || !imagePath) continue;
            await mysql.run(
                `INSERT INTO hinh_anh_su_kien (id, sk_id, duong_dan, alt_text, thu_tu)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE sk_id=VALUES(sk_id), duong_dan=VALUES(duong_dan),
                    alt_text=VALUES(alt_text), thu_tu=VALUES(thu_tu)`,
                [id, eventId, imagePath, text(row.alt_text || row.mo_ta), nullableNumber(row.thu_tu) || 0]
            );
        }

        for (const row of source.events) {
            const eventId = Number(row.id);
            const imagePath = text(row.hinh_anh).trim();
            if (!Number.isInteger(eventId) || !imagePath) continue;
            await mysql.run(
                `INSERT INTO hinh_anh_su_kien (sk_id, duong_dan, alt_text, thu_tu)
                 SELECT ?, ?, ?, 0
                 WHERE NOT EXISTS (
                     SELECT 1 FROM hinh_anh_su_kien WHERE sk_id = ? AND duong_dan = ?
                 )`,
                [eventId, imagePath, text(row.ten), eventId, imagePath]
            );
        }
    });

    return summary;
}

async function main() {
    try {
        require('sqlite3');
    } catch {
        throw new Error('Chưa cài sqlite3. Chạy: npm.cmd install');
    }

    if (!fs.existsSync(sqlitePath)) {
        throw new Error(`Không tìm thấy file SQLite: ${sqlitePath}`);
    }

    console.log('Khởi tạo MySQL schema...');
    await initializeDatabase();

    console.log(`Đọc SQLite: ${sqlitePath}`);
    const sqlite = await openSqlite(sqlitePath);
    try {
        const tables = await sqliteAll(
            sqlite,
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
        );
        const tableNames = new Set(tables.map((table) => table.name));
        console.log(`Bảng nguồn: ${[...tableNames].join(', ') || '(không có)'}`);
        const summary = await migrate(sqlite, tableNames);
        console.log('Số dòng đã đọc:', summary);
    } finally {
        await closeSqlite(sqlite);
    }

    console.log('Migration hoàn tất. Có thể chạy lại an toàn trên cùng database.');
}

main()
    .catch((err) => {
        console.error('Migration thất bại:', err.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await db.closePool();
    });
