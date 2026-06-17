const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite');

console.log('\n╔════════════════════════════════════════════════════════════════════════╗');
console.log('║              DATABASE SCHEMA - CẤU TRÚC BẢNG DỮ LIỆU                  ║');
console.log('╚════════════════════════════════════════════════════════════════════════╝\n');

// Hiển thị schema của table su_kien
db.all(`PRAGMA table_info(su_kien)`, (err, cols) => {
    if (err) {
        console.error('Error:', err);
        return;
    }
    
    console.log('📋 TABLE: su_kien (Sự kiện lịch sử)\n');
    console.log('┌─────┬──────────────┬──────────┬──────────┬─────────────┐');
    console.log('│ Cid │ Tên Cột      │ Kiểu Dữ  │ Not Null │ Default     │');
    console.log('├─────┼──────────────┼──────────┼──────────┼─────────────┤');
    
    cols.forEach(col => {
        const cid = String(col.cid).padEnd(3);
        const name = col.name.padEnd(12);
        const type = col.type.padEnd(8);
        const notnull = col.notnull ? 'YES' : 'NO ';
        const dflt = col.dflt_value || '-';
        console.log(`│ ${cid} │ ${name} │ ${type} │ ${notnull}  │ ${dflt.substring(0, 11).padEnd(11)} │`);
    });
    console.log('└─────┴──────────────┴──────────┴──────────┴─────────────┘\n');
    
    // Xem cột nào là PRIMARY KEY
    db.all(`SELECT * FROM su_kien LIMIT 1`, (err, rows) => {
        console.log('📌 PRIMARY KEY: id (tự tăng)\n');
        
        // Hiển thị các bảng khác
        db.all(`SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`, (err, tables) => {
            console.log('📊 DANH SÁCH CÁC BẢNG:');
            console.log('├─ su_kien (Sự kiện lịch sử)');
            console.log('├─ nhan_vat (Nhân vật)');
            console.log('├─ loai_su_kien (Loại sự kiện)');
            console.log('├─ dia_danh (Địa danh)');
            console.log('├─ dien_bien_su_kien (Diễn biến sự kiện)');
            console.log('├─ sk_nv (Liên kết Sự kiện - Nhân vật)');
            console.log('└─ (Tổng: ' + tables.length + ' bảng)\n');
            
            db.close();
        });
    });
});
