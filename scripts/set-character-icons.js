#!/usr/bin/env node
/**
 * Gan icon rieng cho tung nhan vat theo vai tro/cau chuyen cua ho,
 * thay cho icon dong loat (nha 🏠 tren ban do, cuon thu 📜 trong panel).
 */
const { run, get, all, db, initializeDatabaseConnection } = require('../config/database');

const ICONS = {
    // Vua / hoang de
    'Trần Thái Tông': '👑',
    'Trần Thánh Tông': '👑',
    'Trần Nhân Tông': '👑',
    'Trần Anh Tông': '👑',
    'Trần Minh Tông': '👑',
    'Trần Dụ Tông': '👑',
    'Trần Nghệ Tông': '👑',
    'Trần Duệ Tông': '👑',
    'Trần Phế Đế': '👑',
    'Trần Thuận Tông': '👑',
    'Trần Thiếu Đế': '👑',
    'Lý Chiêu Hoàng': '👑',
    'Hồ Quý Ly': '👑',
    'Chế Mân': '👑',
    'Chế Bồng Nga': '👑',

    // Cong chua
    'Huyền Trân Công chúa': '👸',

    // Thai su / quyen than
    'Trần Thủ Độ': '🎖️',

    // Danh tuong Dai Viet
    'Trần Hưng Đạo': '⚔️',
    'Lê Phụ Trần': '⚔️',
    'Trần Quang Khải': '⚔️',
    'Trần Quốc Toản': '⚔️',
    'Phạm Ngũ Lão': '⚔️',
    'Trần Nhật Duật': '⚔️',
    'Trần Khánh Dư': '⚔️',
    'Trần Khát Chân': '⚔️',

    // Gia tuong / anh hung dan gian (boi loi)
    'Yết Kiêu': '🛶',
    'Dã Tượng': '🛶',

    // Danh si / su gia / van than
    'Lê Văn Hưu': '📜',
    'Trương Hán Siêu': '📜',
    'Nguyễn Trung Ngạn': '📜',
    'Đoàn Nhữ Hài': '📜',

    // Nha giao
    'Chu Văn An': '👨‍🏫',

    // Trang nguyen
    'Mạc Đĩnh Chi': '🎓',

    // Tuong Nguyen Mong (doi thu)
    'Thoát Hoan': '🐎',
    'Toa Đô': '🐎',
    'Ô Mã Nhi': '🐎',
    'Ngột Lương Hợp Thai': '🐎',
    'Trương Văn Hổ': '🚢',
};

async function main() {
    await initializeDatabaseConnection();

    let updated = 0;
    for (const [ten, icon] of Object.entries(ICONS)) {
        const row = await get('SELECT id FROM nhan_vat WHERE ten = ?', [ten]);
        if (!row) { console.log(`Khong tim thay: ${ten}`); continue; }
        await run('UPDATE nhan_vat SET icon = ? WHERE id = ?', [icon, row.id]);
        updated++;
    }
    console.log(`Da gan icon cho ${updated} nhan vat.`);

    const missing = await all("SELECT ten FROM nhan_vat WHERE icon IS NULL OR TRIM(icon) = ''");
    if (missing.length) {
        console.log('Con thieu icon (se dung icon mac dinh):', missing.map(m => m.ten).join(', '));
    } else {
        console.log('Tat ca nhan vat da co icon rieng.');
    }
}

main()
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(async () => { if (db.getPool()) await db.getPool().end(); });
