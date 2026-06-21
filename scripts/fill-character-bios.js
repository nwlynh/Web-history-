#!/usr/bin/env node
/**
 * Bo sung tieu su, que quan, nam sinh/mat cho cac nhan vat dang la
 * ban ghi rong (duoc tao tu dong khi su kien tham chieu ten nhung
 * chua co ho so day du). Gop 2 ban "Huyen Tran" / "Huyen Tran Cong chua".
 */
const { run, get, db, initializeDatabaseConnection } = require('../config/database');

const PROFILES = [
    {
        ten: 'Lý Chiêu Hoàng',
        mo_ta: 'Vị vua thứ 9 và cũng là vị vua cuối cùng của nhà Lý, lên ngôi lúc 7 tuổi. Năm 1225, bà nhường ngôi cho chồng là Trần Cảnh, mở đầu vương triều Trần.',
        nam_sinh: 1218, nam_mat: 1278,
        que_quan: 'Thăng Long (Hà Nội)',
        lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Thủ Độ',
        mo_ta: 'Thái sư khai quốc nhà Trần, người sắp đặt cuộc chuyển giao quyền lực từ nhà Lý sang nhà Trần. Ông giữ vai trò trọng yếu trong kháng chiến chống Mông Cổ lần thứ nhất (1258), nổi tiếng với câu nói khẳng khái: "Đầu thần chưa rơi xuống đất, xin bệ hạ đừng lo".',
        nam_sinh: 1194, nam_mat: 1264,
        que_quan: 'Lưu Xá, Hưng Hà, Thái Bình',
        lat: 20.5267, lng: 106.2167,
    },
    {
        ten: 'Lê Phụ Trần',
        mo_ta: 'Tướng nhà Trần (sau đổi tên là Lê Tần), có công cứu vua Trần Thái Tông thoát hiểm trong trận Bình Lệ Nguyên chống quân Mông Cổ năm 1258. Sau đó ông được vua gả công chúa Chiêu Thánh (Lý Chiêu Hoàng).',
        nam_sinh: null, nam_mat: null,
        que_quan: 'Phủ Lý, Đông Sơn, Thanh Hóa',
        lat: 19.7, lng: 105.6,
    },
    {
        ten: 'Lê Văn Hưu',
        mo_ta: 'Nhà sử học đời Trần, tác giả bộ Đại Việt Sử Ký hoàn thành năm 1272 — bộ quốc sử đầu tiên của nước ta, đặt nền móng cho nền sử học Việt Nam.',
        nam_sinh: 1230, nam_mat: 1322,
        que_quan: 'Phủ Lý, Đông Sơn, Thanh Hóa',
        lat: 19.7, lng: 105.6,
    },
    {
        ten: 'Trần Quang Khải',
        mo_ta: 'Con thứ ba của Trần Thái Tông, tước Chiêu Minh Đại vương, giữ chức Tướng quốc Thái úy. Ông cùng Trần Hưng Đạo lập nhiều công lớn trong kháng chiến chống Nguyên Mông, nổi bật là trận Chương Dương năm 1285. Ông cũng là một nhà thơ có tiếng đương thời.',
        nam_sinh: 1241, nam_mat: 1294,
        que_quan: 'Thăng Long (Hà Nội)',
        lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Quốc Toản',
        mo_ta: 'Thiếu niên anh hùng hoàng tộc Trần, nổi tiếng với giai thoại bóp nát quả cam vì còn nhỏ tuổi không được tham dự Hội nghị Bình Than (1282). Sau đó ông tự lập đội quân với cờ thêu sáu chữ "Phá cường địch, báo hoàng ân", lập công trong kháng chiến chống Nguyên Mông lần thứ hai và hy sinh khi tuổi còn rất trẻ.',
        nam_sinh: 1267, nam_mat: 1285,
        que_quan: 'Thăng Long (Hà Nội)',
        lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Trần Thánh Tông',
        mo_ta: 'Vua thứ hai nhà Trần, trị vì 1258–1278, sau làm Thượng hoàng. Ông cùng con là Trần Nhân Tông trực tiếp chỉ đạo cuộc kháng chiến chống Nguyên Mông lần thứ hai, trong đó có việc triệu tập Hội nghị Diên Hồng.',
        nam_sinh: 1240, nam_mat: 1290,
        que_quan: 'Thăng Long (Hà Nội)',
        lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Phạm Ngũ Lão',
        mo_ta: 'Danh tướng nhà Trần, học trò và con rể của Trần Hưng Đạo. Giai thoại kể ông ngồi đan sọt bên đường mải nghĩ binh pháp đến mức bị giáo đâm vào đùi vẫn không hay biết. Ông lập nhiều công lớn trong kháng chiến chống Nguyên Mông lần thứ hai và thứ ba.',
        nam_sinh: 1255, nam_mat: 1320,
        que_quan: 'Phù Ủng, Ân Thi, Hưng Yên',
        lat: 20.7833, lng: 106.0667,
    },
    {
        ten: 'Trần Nhật Duật',
        mo_ta: 'Hoàng tử nhà Trần, tước Chiêu Văn Vương, nổi tiếng am hiểu ngôn ngữ và phong tục nhiều dân tộc. Ông có công lớn về ngoại giao và quân sự trong kháng chiến chống Nguyên Mông, đặc biệt là trận Hàm Tử năm 1285.',
        nam_sinh: 1255, nam_mat: 1330,
        que_quan: 'Thăng Long (Hà Nội)',
        lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Yết Kiêu',
        mo_ta: 'Gia tướng trung thành của Trần Hưng Đạo, nổi tiếng với tài bơi lặn phi thường. Ông có công đục chìm nhiều thuyền chiến của quân Nguyên Mông, góp phần vào các chiến thắng của nhà Trần.',
        nam_sinh: null, nam_mat: null,
        que_quan: 'Hạ Bì, Gia Lộc, Hải Dương',
        lat: 20.8333, lng: 106.3333,
    },
    {
        ten: 'Trần Anh Tông',
        mo_ta: 'Vua thứ tư nhà Trần, trị vì 1293–1314, con của Trần Nhân Tông. Ông tiếp tục chính sách hòa hiếu với Chiêm Thành, trong đó có việc gả công chúa Huyền Trân cho vua Chế Mân để đổi lấy hai châu Ô, Lý.',
        nam_sinh: 1276, nam_mat: 1320,
        que_quan: 'Thăng Long (Hà Nội)',
        lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Huyền Trân Công chúa',
        mo_ta: 'Con gái Trần Nhân Tông, được gả cho vua Chế Mân của Chiêm Thành năm 1306 để đổi lấy hai châu Ô, Lý (Thuận Hóa). Sau khi Chế Mân mất, bà trở về Đại Việt và xuất gia tu hành.',
        nam_sinh: 1287, nam_mat: 1340,
        que_quan: 'Thăng Long (Hà Nội)',
        lat: 21.0285, lng: 105.8542,
    },
    {
        ten: 'Hồ Quý Ly',
        mo_ta: 'Đại thần cuối triều Trần, phế truất Trần Thiếu Đế để lập nhà Hồ năm 1400, đổi quốc hiệu thành Đại Ngu. Ông thực hiện nhiều cải cách như phát hành tiền giấy, đo đạc lại ruộng đất.',
        nam_sinh: 1336, nam_mat: 1407,
        que_quan: 'Đại Lại, Vĩnh Lộc, Thanh Hóa',
        lat: 20.0167, lng: 105.6167,
    },
];

async function main() {
    await initializeDatabaseConnection();

    for (const p of PROFILES) {
        const row = await get('SELECT id FROM nhan_vat WHERE ten = ?', [p.ten]);
        if (!row) {
            console.log(`Bo qua (khong tim thay): ${p.ten}`);
            continue;
        }
        await run(
            `UPDATE nhan_vat SET mo_ta=?, nam_sinh=?, nam_mat=?, que_quan=?, lat=?, lng=? WHERE id=?`,
            [p.mo_ta, p.nam_sinh, p.nam_mat, p.que_quan, p.lat, p.lng, row.id]
        );
        console.log(`Da bo sung: #${row.id} ${p.ten}`);
    }

    // Gop ban "Huyen Tran" (rong) vao "Huyen Tran Cong chua" (vua bo sung)
    const main_ = await get(`SELECT id FROM nhan_vat WHERE ten = 'Huyền Trân Công chúa'`);
    const dup = await get(`SELECT id FROM nhan_vat WHERE ten = 'Huyền Trân'`);
    if (main_ && dup) {
        await run('DELETE FROM nhan_vat WHERE id = ?', [dup.id]);
        console.log(`Da xoa ban trung "Huyền Trân" (#${dup.id}), giu "Huyền Trân Công chúa" (#${main_.id})`);
    }

    console.log('Hoan tat bo sung tieu su nhan vat.');
}

main()
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(async () => { if (db.getPool()) await db.getPool().end(); });
