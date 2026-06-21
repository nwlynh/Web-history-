#!/usr/bin/env node
/**
 * Bo sung them nhieu nhan vat lich su thoi Tran: cac vua con thieu,
 * danh tuong, danh si, va cac nhan vat doi dau (tuong Nguyen Mong,
 * vua Chiem Thanh) da duoc nhac trong mo_ta su kien nhung chua co ho so.
 */
const { run, get, db, initializeDatabaseConnection } = require('../config/database');

const NEW_CHARACTERS = [
    // --- Vua nha Tran con thieu ---
    {
        ten: 'Trần Minh Tông',
        mo_ta: 'Vua thứ năm nhà Trần, trị vì 1314–1329. Thời kỳ ông cai trị tương đối ổn định, trọng dụng nhiều danh sĩ như Trương Hán Siêu, Nguyễn Trung Ngạn, Chu Văn An.',
        nam_sinh: 1300, nam_mat: 1357, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Dụ Tông',
        mo_ta: 'Vua thứ bảy nhà Trần, lên ngôi năm 1341. Đầu đời trị vì tương đối ổn định, nhưng cuối đời ăn chơi xa hoa khiến triều chính suy yếu, mở đầu giai đoạn khủng hoảng cuối nhà Trần.',
        nam_sinh: 1336, nam_mat: 1369, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Nghệ Tông',
        mo_ta: 'Vua thứ tám nhà Trần, lên ngôi năm 1370 sau khi dẹp được loạn Dương Nhật Lễ. Ông tin dùng Hồ Quý Ly, vô tình tạo điều kiện cho họ Hồ thâu tóm quyền lực sau này.',
        nam_sinh: 1321, nam_mat: 1394, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Duệ Tông',
        mo_ta: 'Vua thứ chín nhà Trần. Năm 1377, ông thân chinh đem quân đánh thành Đồ Bàn của Chiêm Thành, bị quân Chiêm phục kích và tử trận, gây tổn thất nặng cho nhà Trần.',
        nam_sinh: 1337, nam_mat: 1377, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Phế Đế',
        mo_ta: 'Vua thứ mười nhà Trần. Do có ý định trừ bỏ thế lực của Hồ Quý Ly, ông bị Thượng hoàng Trần Nghệ Tông ép thắt cổ tự tử năm 1388.',
        nam_sinh: 1361, nam_mat: 1388, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Thuận Tông',
        mo_ta: 'Vua thứ mười một nhà Trần, con rể Hồ Quý Ly. Ông bị Hồ Quý Ly ép nhường ngôi cho con trai rồi đi tu, sau đó bị sát hại năm 1399.',
        nam_sinh: 1377, nam_mat: 1399, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Thiếu Đế',
        mo_ta: 'Vua thứ mười hai và cũng là vị vua cuối cùng của nhà Trần, lên ngôi lúc mới ba tuổi. Năm 1400, ông bị Hồ Quý Ly phế truất, chính thức kết thúc 175 năm trị vì của nhà Trần.',
        nam_sinh: 1396, nam_mat: null, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    // --- Danh tuong ---
    {
        ten: 'Trần Khánh Dư',
        mo_ta: 'Danh tướng nhà Trần, tính cách ngang ngạnh nhưng tài năng quân sự xuất sắc. Năm 1288, ông chỉ huy quân dân đánh tan đoàn thuyền lương của Trương Văn Hổ tại Vân Đồn, góp phần quyết định vào đại thắng Bạch Đằng.',
        nam_sinh: null, nam_mat: 1339, que_quan: 'Thăng Long (Hà Nội)', lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Dã Tượng',
        mo_ta: 'Gia tướng trung thành của Trần Hưng Đạo, cùng với Yết Kiêu nổi tiếng với lòng can đảm và sự tận trung, nhiều lần cứu chủ tướng thoát hiểm trong các cuộc kháng chiến chống Nguyên Mông.',
        nam_sinh: null, nam_mat: null, que_quan: 'Quý Cao, Tứ Kỳ, Hải Dương', lat: 20.85, lng: 106.45,
    },
    {
        ten: 'Trần Khát Chân',
        mo_ta: 'Tướng nhà Trần, chỉ huy dùng súng thần cơ bắn chết vua Chiêm Thành Chế Bồng Nga trên sông Hải Triều, chặn đứng các cuộc tấn công của Chiêm Thành vào cuối thời Trần. Sau đó ông bị Hồ Quý Ly sát hại vì nghi mưu phản.',
        nam_sinh: 1370, nam_mat: 1399, que_quan: 'Hà Lãng, Vĩnh Lộc, Thanh Hóa', lat: 20.05, lng: 105.6,
    },
    // --- Danh si / van than ---
    {
        ten: 'Trương Hán Siêu',
        mo_ta: 'Văn thần, học trò của Trần Hưng Đạo, nổi tiếng với bài "Bạch Đằng giang phú" ca ngợi chiến thắng lịch sử trên sông Bạch Đằng. Ông phục vụ qua nhiều triều vua Trần và được trọng dụng vì văn tài.',
        nam_sinh: null, nam_mat: 1354, que_quan: 'Phúc Am, Yên Ninh, Ninh Bình', lat: 20.25, lng: 105.97,
    },
    {
        ten: 'Mạc Đĩnh Chi',
        mo_ta: 'Trạng nguyên nhà Trần, nổi tiếng tài ứng đối xuất sắc khi đi sứ nhà Nguyên, được vua Nguyên khen tặng và phong là "Lưỡng quốc Trạng nguyên".',
        nam_sinh: 1272, nam_mat: 1346, que_quan: 'Lũng Động, Chí Linh, Hải Dương', lat: 21.17, lng: 106.4,
    },
    {
        ten: 'Nguyễn Trung Ngạn',
        mo_ta: 'Văn thần, sử gia thời Trần, từng giữ nhiều chức vụ quan trọng và tham gia soạn bộ "Hoàng triều đại điển" cùng "Hình thư" của nhà Trần.',
        nam_sinh: 1289, nam_mat: 1370, que_quan: 'Thổ Hoàng, Ân Thi, Hưng Yên', lat: 20.75, lng: 106.05,
    },
    {
        ten: 'Chu Văn An',
        mo_ta: 'Nhà giáo nổi tiếng cuối thời Trần, từng dâng "Thất trảm sớ" xin vua Trần Dụ Tông chém bảy nịnh thần nhưng không được chấp thuận, sau ông từ quan về dạy học. Ông được tôn vinh là "Vạn thế sư biểu".',
        nam_sinh: 1292, nam_mat: 1370, que_quan: 'Quang Liệt, Thanh Trì, Hà Nội', lat: 20.93, lng: 105.83,
    },
    {
        ten: 'Đoàn Nhữ Hài',
        mo_ta: 'Văn thần trẻ tuổi nổi tiếng thời Trần Anh Tông, có công lớn về ngoại giao và hành chính, từng giữ vai trò quan trọng trong quan hệ với Chiêm Thành.',
        nam_sinh: 1280, nam_mat: 1335, que_quan: 'Thanh Miện, Hải Dương', lat: 20.78, lng: 106.34,
    },
    // --- Doi thu lich su: tuong Nguyen Mong ---
    {
        ten: 'Thoát Hoan',
        mo_ta: 'Con trai Hốt Tất Liệt, hai lần được cử làm tổng chỉ huy quân Nguyên Mông xâm lược Đại Việt (1285 và 1287–1288), cả hai lần đều thất bại nặng nề và phải tháo chạy về nước, có lần phải chui vào ống đồng để thoát thân.',
        nam_sinh: null, nam_mat: 1317, que_quan: 'Đế quốc Nguyên Mông', lat: null, lng: null,
    },
    {
        ten: 'Toa Đô',
        mo_ta: 'Tướng quân Nguyên Mông, tham gia cuộc xâm lược Đại Việt lần thứ hai. Bị quân Trần do Trần Hưng Đạo chỉ huy đánh bại và tử trận tại Tây Kết năm 1285.',
        nam_sinh: null, nam_mat: 1285, que_quan: 'Đế quốc Nguyên Mông', lat: null, lng: null,
    },
    {
        ten: 'Ô Mã Nhi',
        mo_ta: 'Tướng thủy quân Nguyên Mông, tham gia cuộc xâm lược Đại Việt lần thứ ba. Bị quân Trần đánh bại và bắt sống trong trận Bạch Đằng năm 1288.',
        nam_sinh: null, nam_mat: 1288, que_quan: 'Đế quốc Nguyên Mông', lat: null, lng: null,
    },
    {
        ten: 'Ngột Lương Hợp Thai',
        mo_ta: 'Tướng Mông Cổ chỉ huy cuộc xâm lược Đại Việt lần thứ nhất năm 1258, bị quân dân nhà Trần đánh bại và phải rút quân về nước.',
        nam_sinh: null, nam_mat: null, que_quan: 'Đế quốc Mông Cổ', lat: null, lng: null,
    },
    {
        ten: 'Trương Văn Hổ',
        mo_ta: 'Tướng hậu cần Nguyên Mông, phụ trách đoàn thuyền chở lương thực tiếp tế cho quân Nguyên. Bị Trần Khánh Dư đánh tan tại Vân Đồn năm 1288, khiến quân Nguyên rơi vào cảnh thiếu lương nghiêm trọng.',
        nam_sinh: null, nam_mat: null, que_quan: 'Đế quốc Nguyên Mông', lat: null, lng: null,
    },
    // --- Vua Chiem Thanh lien quan ---
    {
        ten: 'Chế Mân',
        mo_ta: 'Vua Chiêm Thành, kết hôn với công chúa Huyền Trân của Đại Việt năm 1306, đổi lại hai châu Ô, Lý (vùng Thuận Hóa) cho nhà Trần.',
        nam_sinh: null, nam_mat: 1307, que_quan: 'Vương quốc Chiêm Thành (Đồ Bàn)', lat: 13.95, lng: 109.1,
    },
    {
        ten: 'Chế Bồng Nga',
        mo_ta: 'Vua Chiêm Thành, nhiều lần đem quân tấn công Đại Việt vào cuối thời Trần, từng khiến vua Trần Duệ Tông tử trận năm 1377. Ông bị tướng Trần Khát Chân dùng súng thần cơ bắn chết trên sông Hải Triều.',
        nam_sinh: null, nam_mat: 1390, que_quan: 'Vương quốc Chiêm Thành (Đồ Bàn)', lat: 13.95, lng: 109.1,
    },
];

// Gan lien ket nhan vat vao cac su kien co san dang con thieu (sk_id, ten_nhan_vat, vai_tro)
const LINKS = [
    [22, 'Trần Dụ Tông', 'Vua lên ngôi'],
    [23, 'Trần Duệ Tông', 'Vua thân chinh, tử trận'],
    [23, 'Chế Bồng Nga', 'Vua Chiêm Thành'],
    [24, 'Trần Khát Chân', 'Chỉ huy dùng súng thần cơ'],
    [24, 'Chế Bồng Nga', 'Bị tiêu diệt'],
    [27, 'Trần Khánh Dư', 'Chỉ huy'],
    [27, 'Trương Văn Hổ', 'Tướng địch bị đánh bại'],
    [20, 'Thoát Hoan', 'Chỉ huy quân Nguyên'],
    [13, 'Toa Đô', 'Tướng địch'],
    [53, 'Toa Đô', 'Tướng địch tử trận'],
    [31, 'Ngột Lương Hợp Thai', 'Chỉ huy quân Mông Cổ'],
    [36, 'Ô Mã Nhi', 'Tướng địch bị bắt'],
    [14, 'Dã Tượng', 'Gia tướng'],
    [16, 'Chế Mân', 'Vua Chiêm Thành'],
    [39, 'Trần Thiếu Đế', 'Vua bị phế truất'],
];

async function main() {
    await initializeDatabaseConnection();

    for (const c of NEW_CHARACTERS) {
        const existing = await get('SELECT id FROM nhan_vat WHERE ten = ?', [c.ten]);
        if (existing) {
            console.log(`Da ton tai, bo qua: ${c.ten}`);
            continue;
        }
        await run(
            `INSERT INTO nhan_vat (ten, mo_ta, nam_sinh, nam_mat, que_quan, lat, lng)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [c.ten, c.mo_ta, c.nam_sinh, c.nam_mat, c.que_quan, c.lat, c.lng]
        );
        console.log(`Da them: ${c.ten}`);
    }

    for (const [skId, ten, vaiTro] of LINKS) {
        const nv = await get('SELECT id FROM nhan_vat WHERE ten = ?', [ten]);
        if (!nv) { console.log(`Bo qua lien ket (khong tim thay nhan vat): ${ten}`); continue; }
        await run('INSERT IGNORE INTO sk_nv (sk_id, nv_id, vai_tro) VALUES (?, ?, ?)', [skId, nv.id, vaiTro]);
    }
    console.log(`Da gan ${LINKS.length} lien ket nhan vat - su kien.`);

    const total = await get('SELECT COUNT(*) c FROM nhan_vat');
    console.log(`Tong so nhan vat hien co: ${total.c}`);
}

main()
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(async () => { if (db.getPool()) await db.getPool().end(); });
