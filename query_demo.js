const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error:', err);
        process.exit(1);
    }
});

// Query dữ liệu Demo
db.all(`SELECT id, nam_bat_dau, loai, ten, mo_ta FROM su_kien WHERE ten LIKE '%Demo%' ORDER BY id DESC LIMIT 1`, (err, rows) => {
    if (err) {
        console.error('Query Error:', err);
    } else {
        console.log('\n=== DỮ LIỆU VỪA LƯU VÀO DATABASE ===\n');
        console.log(JSON.stringify(rows, null, 2));
    }
    
    // Đếm tổng số record trong table
    db.get(`SELECT COUNT(*) as total FROM su_kien`, (err, row) => {
        if (err) {
            console.error('Count Error:', err);
        } else {
            console.log(`\nTổng số sự kiện trong database: ${row.total}`);
        }
        db.close();
    });
});
