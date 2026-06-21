#!/usr/bin/env node
/**
 * 1) Gop them cac su kien trung noi dung nhung khac ten (du lieu mau
 *    SAMPLE_EVENTS chong len du lieu thuc te duoc nhap sau).
 * 2) Tach 3 cuoc khang chien chong Nguyen Mong thanh su kien cha +
 *    cac tran danh la su kien con (dung bang) de hien thi khung nho
 *    duoi noi dung su kien chinh.
 */
const { run, get, db, initializeDatabaseConnection } = require('../config/database');

async function mergeInto(keeper, loser) {
    await run(`INSERT IGNORE INTO sk_nv (sk_id, nv_id, vai_tro) SELECT ?, nv_id, vai_tro FROM sk_nv WHERE sk_id = ?`, [keeper, loser]);
    await run('UPDATE dien_bien_su_kien SET sk_id = ? WHERE sk_id = ?', [keeper, loser]);
    await run('UPDATE gop_y SET sk_id = ? WHERE sk_id = ?', [keeper, loser]);
    await run('DELETE FROM su_kien WHERE id = ?', [loser]);
    console.log(`Da gop: giu #${keeper}, xoa #${loser}`);
}

async function charId(ten) {
    const row = await get('SELECT id FROM nhan_vat WHERE ten = ?', [ten]);
    if (!row) throw new Error(`Khong tim thay nhan vat: ${ten}`);
    return row.id;
}

async function addNv(skId, ten, vaiTro) {
    const nvId = await charId(ten);
    await run('INSERT IGNORE INTO sk_nv (sk_id, nv_id, vai_tro) VALUES (?, ?, ?)', [skId, nvId, vaiTro]);
}

async function createChild(parentId, data) {
    const result = await run(
        `INSERT INTO su_kien
         (nam_bat_dau, nam_ket_thuc, loai, ten, phu_de, mo_ta, ket_qua,
          lat, lng, vi_tri_mo_ta, nguon, hinh_anh, tags, trang_thai, parent_id)
         VALUES (?, ?, 'quan-su', ?, ?, ?, ?, ?, ?, ?, ?, '', '[]', 'da-xuat-ban', ?)`,
        [
            data.nam, data.nam, data.ten, data.phu_de, data.mo_ta, data.ket_qua,
            data.lat, data.lng, data.vi_tri, data.nguon || 'Đại Việt Sử Ký Toàn Thư',
            parentId,
        ]
    );
    return result.lastID;
}

async function main() {
    await initializeDatabaseConnection();

    // --- 1. Gop du lieu mau trung voi du lieu thuc te (ten khac nhau) ---
    await mergeInto(6, 1);   // Thanh lap vuong trieu Tran  <- Thanh lap nha Tran
    await mergeInto(13, 35); // Khang chien lan 2 (giu ban nhieu nv hon)
    await mergeInto(39, 5);  // Ho Quy Ly lap nha Ho <- Nhuong ngoi - Ket thuc nha Tran
    await run('DELETE FROM su_kien WHERE id = 4'); // Chien dich Van Kiep: noi dung mo nhat, trung lap
    console.log('Da xoa #4 (noi dung mo nhat, trung lap voi cac su kien khac)');

    // id3 "Tran Bach Dang" (mau) trung voi id36 "Chien thang song Bach Dang 1288" (ban day du hon)
    await mergeInto(36, 3);

    // --- 2. Gan su kien con (da co san, chi can gan parent_id) ---
    await run('UPDATE su_kien SET parent_id = 13 WHERE id = 20'); // Thoat Hoan xam luoc -> mo dau khang chien lan 2
    await run('UPDATE su_kien SET parent_id = 14 WHERE id = 27'); // Chien thang Van Don -> con cua lan 3
    await run('UPDATE su_kien SET parent_id = 14 WHERE id = 36'); // Chien thang Bach Dang -> con cua lan 3
    console.log('Da gan parent_id cho cac su kien con co san (20, 27, 36)');

    // Don gian lai ten/phu_de su kien cha lan 3 (bo phan trung voi ten con)
    await run(
        `UPDATE su_kien SET ten = ?, phu_de = ? WHERE id = 14`,
        ['Kháng chiến chống Nguyên Mông lần thứ ba', 'Vân Đồn - Bạch Đằng']
    );

    // --- 3. Vi&et lai su kien con cho Khang chien lan 1 (id 31) ---
    // Tai su dung id 2 "Tran Dong Bo Dai" -> sua thanh "Tran Binh Le Nguyen"
    await run(
        `UPDATE su_kien SET ten=?, phu_de=?, mo_ta=?, ket_qua=?, lat=?, lng=?, vi_tri_mo_ta=?, parent_id=31
         WHERE id = 2`,
        [
            'Trận Bình Lệ Nguyên',
            'Tháng 1/1258',
            'Vua Trần Thái Tông trực tiếp chỉ huy quân Trần chặn đánh quân Mông Cổ tại Bình Lệ Nguyên. Trước thế giặc quá mạnh, quân Trần chủ động rút lui để bảo toàn lực lượng; tướng Lê Phụ Trần đã liều mình bảo vệ vua thoát hiểm trong trận này.',
            'Quân Trần rút lui chiến lược, thực hiện kế "vườn không nhà trống", bảo toàn lực lượng cho đợt phản công sau.',
            21.35, 105.65,
            'Bình Lệ Nguyên (Bình Xuyên, Vĩnh Phúc)',
        ]
    );
    await run('DELETE FROM sk_nv WHERE sk_id = 2'); // xoa lien ket nv cu (Tran Hung Dao) de gan lai dung nguoi
    await addNv(2, 'Trần Thái Tông', 'Chỉ huy');
    await addNv(2, 'Lê Phụ Trần', 'Bảo vệ vua');
    console.log('Da viet lai #2 thanh "Tran Binh Le Nguyen" (con cua #31)');

    const dongBoDauId = await createChild(31, {
        nam: 1258,
        ten: 'Trận Đông Bộ Đầu',
        phu_de: 'Tháng 1/1258',
        mo_ta: 'Sau khi rút lui khỏi Bình Lệ Nguyên, quân dân nhà Trần dưới sự chỉ huy của Trần Thái Tông và Thái sư Trần Thủ Độ bất ngờ phản công tại bến Đông Bộ Đầu, đánh đuổi quân Mông Cổ ra khỏi Thăng Long chỉ sau chưa đầy một tháng chiếm đóng.',
        ket_qua: 'Quân Mông Cổ hoảng loạn rút chạy về nước, Thăng Long được giải phóng hoàn toàn.',
        lat: 21.045, lng: 105.847,
        vi_tri: 'Đông Bộ Đầu (Hà Nội)',
    });
    await addNv(dongBoDauId, 'Trần Thái Tông', 'Chỉ huy tối cao');
    await addNv(dongBoDauId, 'Trần Thủ Độ', 'Thái sư');
    console.log(`Da tao #${dongBoDauId} "Tran Dong Bo Dau" (con cua #31)`);

    // --- 4. Tao su kien con cho Khang chien lan 2 (id 13) ---
    const hamTuId = await createChild(13, {
        nam: 1285,
        ten: 'Trận Hàm Tử',
        phu_de: 'Tháng 4/1285',
        mo_ta: 'Trần Nhật Duật chỉ huy quân Trần đánh tan đạo quân Nguyên do Toa Đô, Ô Mã Nhi chỉ huy tại Hàm Tử, mở đầu loạt phản công quyết định của quân dân nhà Trần trong cuộc kháng chiến lần thứ hai.',
        ket_qua: 'Đại thắng, mở đường cho các chiến thắng tiếp theo tại Chương Dương, Tây Kết.',
        lat: 20.83, lng: 106.0,
        vi_tri: 'Hàm Tử Quan (Khoái Châu, Hưng Yên)',
    });
    await addNv(hamTuId, 'Trần Nhật Duật', 'Chỉ huy');

    const chuongDuongId = await createChild(13, {
        nam: 1285,
        ten: 'Trận Chương Dương',
        phu_de: 'Tháng 6/1285',
        mo_ta: 'Trần Quang Khải chỉ huy quân Trần bất ngờ tấn công căn cứ thủy quân Nguyên tại Chương Dương Độ, đại thắng và mở đường tiến về giải phóng kinh thành Thăng Long.',
        ket_qua: 'Quân Nguyên tan vỡ, quân Trần tiến vào giải phóng Thăng Long.',
        lat: 20.95, lng: 105.9667,
        vi_tri: 'Chương Dương Độ (Thường Tín, Hà Nội)',
    });
    await addNv(chuongDuongId, 'Trần Quang Khải', 'Chỉ huy trận Chương Dương');

    const tayKetId = await createChild(13, {
        nam: 1285,
        ten: 'Trận Tây Kết',
        phu_de: 'Tháng 6/1285',
        mo_ta: 'Quân Trần dưới sự chỉ huy của Trần Hưng Đạo bao vây và đánh tan đạo quân của Toa Đô tại Tây Kết, tướng Toa Đô tử trận. Thoát Hoan phải chui vào ống đồng trốn chạy về nước.',
        ket_qua: 'Đánh tan hoàn toàn quân xâm lược, kết thúc thắng lợi cuộc kháng chiến lần thứ hai.',
        lat: 20.8, lng: 106.02,
        vi_tri: 'Tây Kết (Khoái Châu, Hưng Yên)',
    });
    await addNv(tayKetId, 'Trần Hưng Đạo', 'Tổng chỉ huy');
    await addNv(tayKetId, 'Trần Quốc Toản', 'Tướng quân');
    console.log(`Da tao 3 tran danh con cho #13: #${hamTuId} Ham Tu, #${chuongDuongId} Chuong Duong, #${tayKetId} Tay Ket`);

    console.log('Hoan tat tai cau truc cac cuoc khang chien chong Nguyen Mong.');
}

main()
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(async () => { if (db.getPool()) await db.getPool().end(); });
