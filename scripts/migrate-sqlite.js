#!/usr/bin/env node
/**
 * Chuyen du lieu tu SQLite (database.sqlite) sang MySQL.
 * Can cai: npm install sqlite3 --save-dev
 */
const path = require('path');
const fs = require('fs');
const { db, run } = require('../config/database');
const { initializeDatabase } = require('../models/SchemaModel');
const EventModel = require('../models/EventModel');

const SQLITE_PATH = process.argv[2] || path.join(__dirname, '..', 'database.sqlite');

function openSqlite(filename) {
    const sqlite3 = require('sqlite3').verbose();
    return new Promise((resolve, reject) => {
        const database = new sqlite3.Database(filename, (err) => {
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

async function main() {
    try {
        require('sqlite3');
    } catch {
        console.error('Chua cai sqlite3. Chay: npm install sqlite3 --save-dev');
        process.exit(1);
    }

    if (!fs.existsSync(SQLITE_PATH)) {
        console.error(`Khong tim thay file SQLite: ${SQLITE_PATH}`);
        process.exit(1);
    }

    console.log('Khoi tao MySQL schema...');
    await initializeDatabase();

    console.log(`Doc SQLite: ${SQLITE_PATH}`);
    const dbSqlite = await openSqlite(SQLITE_PATH);
    const tables = await sqliteAll(
        dbSqlite,
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    );
    const tableNames = new Set(tables.map((t) => t.name));
    console.log('Bang SQLite:', [...tableNames].join(', '));

    if (tableNames.has('loai_su_kien')) {
        const rows = await sqliteAll(dbSqlite, 'SELECT * FROM loai_su_kien');
        console.log(`  loai_su_kien: ${rows.length} dong`);
        for (const row of rows) {
            await run(
                `INSERT INTO loai_su_kien (id, ten, icon) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE ten = VALUES(ten), icon = VALUES(icon)`,
                [row.id, row.ten, row.icon || '']
            );
        }
    }

    if (tableNames.has('su_kien')) {
        const events = await sqliteAll(dbSqlite, 'SELECT * FROM su_kien ORDER BY id');
        console.log(`  su_kien: ${events.length} dong`);
        for (const row of events) {
            let tags = [];
            try { tags = JSON.parse(row.tags || '[]'); } catch { tags = []; }

            let nvRows = [];
            if (tableNames.has('sk_nv') && tableNames.has('nhan_vat')) {
                nvRows = await sqliteAll(
                    dbSqlite,
                    `SELECT n.ten, sn.vai_tro FROM sk_nv sn
                     JOIN nhan_vat n ON n.id = sn.nv_id WHERE sn.sk_id = ?`,
                    [row.id]
                );
            }

            let subRows = [];
            if (tableNames.has('dien_bien_su_kien')) {
                subRows = await sqliteAll(
                    dbSqlite,
                    'SELECT * FROM dien_bien_su_kien WHERE sk_id = ? ORDER BY thu_tu',
                    [row.id]
                );
            }

            await EventModel.create({
                nam_bat_dau: row.nam_bat_dau,
                nam_ket_thuc: row.nam_ket_thuc,
                loai: row.loai,
                ten: row.ten,
                phu_de: row.phu_de || '',
                mo_ta: row.mo_ta,
                ket_qua: row.ket_qua || '',
                lat: row.lat,
                lng: row.lng,
                vi_tri_mo_ta: row.vi_tri_mo_ta || '',
                nguon: row.nguon || '',
                hinh_anh: row.hinh_anh || '',
                tags,
                trang_thai: row.trang_thai === 'ban-nhap' ? 'ban-nhap' : 'da-xuat-ban',
                nv: nvRows.map((n) => ({ ten: n.ten, vai_tro: n.vai_tro || '' })),
                subbattles: subRows.map((s) => ({
                    date: s.thoi_gian || '',
                    title: s.tieu_de,
                    result: s.ket_qua || '',
                    note: s.ghi_chu || '',
                })),
            });
        }
    }

    dbSqlite.close();
    console.log('Migration hoan tat.');
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(async () => {
        if (db.getPool()) await db.getPool().end();
    });
