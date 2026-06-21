#!/usr/bin/env node
/**
 * Bo sung ngan hang cau hoi quiz chu de "nha-tran" vao bang quiz_cau_hoi.
 * Cac cau hoi va dap an da duoc doi chieu voi Dai Viet Su Ky Toan Thu va
 * du lieu su kien/nhan vat hien co trong CSDL truoc khi nap.
 */
const { run, get, db, initializeDatabaseConnection } = require('../config/database');

const CAU_HOI = [
    {
        cau_hoi: 'Nhà Trần được thành lập năm nào, khi Lý Chiêu Hoàng nhường ngôi cho ai?',
        dap_an_a: 'Năm 1226 — Trần Thủ Độ',
        dap_an_b: 'Năm 1225 — Trần Cảnh',
        dap_an_c: 'Năm 1258 — Trần Hưng Đạo',
        dap_an_d: 'Năm 1230 — Trần Quang Khải',
        dap_an_dung: 'B',
        giai_thich: 'Lý Chiêu Hoàng nhường ngôi cho Trần Cảnh năm 1225, mở đầu triều Trần.',
        do_kho: 'de',
    },
    {
        cau_hoi: 'Ai là vị vua khai quốc của nhà Trần?',
        dap_an_a: 'Trần Thánh Tông',
        dap_an_b: 'Trần Thái Tông (Trần Cảnh)',
        dap_an_c: 'Trần Nhân Tông',
        dap_an_d: 'Trần Anh Tông',
        dap_an_dung: 'B',
        giai_thich: 'Trần Cảnh lên ngôi năm 1225, lấy hiệu là Trần Thái Tông, là vị vua đầu tiên của nhà Trần.',
        do_kho: 'de',
    },
    {
        cau_hoi: 'Quân Nguyên Mông xâm lược Đại Việt dưới thời Trần tổng cộng mấy lần?',
        dap_an_a: '2 lần',
        dap_an_b: '3 lần',
        dap_an_c: '4 lần',
        dap_an_d: '5 lần',
        dap_an_dung: 'B',
        giai_thich: 'Quân Mông Nguyên xâm lược Đại Việt 3 lần: năm 1258, 1285 và 1288.',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: 'Ai là tổng chỉ huy quân đội Đại Việt trong các cuộc kháng chiến chống Nguyên Mông lần thứ hai và thứ ba?',
        dap_an_a: 'Trần Quang Khải',
        dap_an_b: 'Trần Nhật Duật',
        dap_an_c: 'Trần Hưng Đạo',
        dap_an_d: 'Trần Khánh Dư',
        dap_an_dung: 'C',
        giai_thich: 'Trần Hưng Đạo (Trần Quốc Tuấn) được vua Trần giao làm Quốc công tiết chế, tổng chỉ huy quân đội trong kháng chiến lần 2 (1285) và lần 3 (1288).',
        do_kho: 'de',
    },
    {
        cau_hoi: 'Trận đánh nào dùng kế cắm cọc gỗ dưới lòng sông để tiêu diệt thuyền chiến quân Nguyên năm 1288?',
        dap_an_a: 'Trận Hàm Tử',
        dap_an_b: 'Trận Chương Dương',
        dap_an_c: 'Trận Tây Kết',
        dap_an_d: 'Trận Bạch Đằng',
        dap_an_dung: 'D',
        giai_thich: 'Trần Hưng Đạo cho cắm cọc gỗ dưới lòng sông Bạch Đằng, lợi dụng thủy triều để đánh tan đoàn thuyền quân Nguyên do Ô Mã Nhi chỉ huy.',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: 'Ai chỉ huy đánh tan đoàn thuyền lương của Trương Văn Hổ tại Vân Đồn năm 1288, góp phần quyết định vào đại thắng Bạch Đằng?',
        dap_an_a: 'Trần Khánh Dư',
        dap_an_b: 'Trần Nhật Duật',
        dap_an_c: 'Trần Quang Khải',
        dap_an_d: 'Yết Kiêu',
        dap_an_dung: 'A',
        giai_thich: 'Trần Khánh Dư chỉ huy quân dân đánh tan đoàn thuyền lương của Trương Văn Hổ tại Vân Đồn, khiến quân Nguyên rơi vào cảnh thiếu lương trầm trọng.',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: '"Hịch tướng sĩ" — bài văn hiệu triệu quân sĩ trước cuộc kháng chiến chống Nguyên Mông lần thứ hai — do ai soạn?',
        dap_an_a: 'Trương Hán Siêu',
        dap_an_b: 'Trần Hưng Đạo',
        dap_an_c: 'Trần Quang Khải',
        dap_an_d: 'Lê Văn Hưu',
        dap_an_dung: 'B',
        giai_thich: 'Trần Hưng Đạo soạn "Hịch tướng sĩ" để khích lệ tinh thần chiến đấu của quân sĩ trước cuộc kháng chiến lần hai.',
        do_kho: 'kho',
    },
    {
        cau_hoi: 'Câu nói khẳng khái "Đầu thần chưa rơi xuống đất, xin bệ hạ đừng lo" là của ai?',
        dap_an_a: 'Trần Thủ Độ',
        dap_an_b: 'Trần Hưng Đạo',
        dap_an_c: 'Trần Thái Tông',
        dap_an_d: 'Trần Quốc Toản',
        dap_an_dung: 'A',
        giai_thich: 'Thái sư Trần Thủ Độ nói câu này để trấn an vua Trần Thái Tông trước thế giặc Mông Cổ xâm lược lần thứ nhất (1258).',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: 'Hội nghị Diên Hồng (1285) được tổ chức nhằm mục đích gì?',
        dap_an_a: 'Bàn việc dời đô',
        dap_an_b: 'Hỏi ý kiến các bô lão nên hòa hay nên đánh quân Nguyên Mông',
        dap_an_c: 'Phong tước cho tướng lĩnh',
        dap_an_d: 'Tổ chức khoa cử',
        dap_an_dung: 'B',
        giai_thich: 'Thượng hoàng Trần Thánh Tông triệu tập các bô lão trong cả nước về điện Diên Hồng để hỏi ý kiến nên hòa hay nên đánh trước nguy cơ Nguyên Mông xâm lược lần hai.',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: 'Hội nghị Bình Than (1282) là nơi vua Trần cùng vương hầu, tướng lĩnh bàn về việc gì?',
        dap_an_a: 'Kế hoạch dời đô về Thanh Hóa',
        dap_an_b: 'Kế đánh giặc Nguyên Mông xâm lược lần hai',
        dap_an_c: 'Việc chia lại ruộng đất',
        dap_an_d: 'Việc lập thái tử',
        dap_an_dung: 'B',
        giai_thich: 'Hội nghị Bình Than do vua Trần Nhân Tông triệu tập năm 1282 để cùng vương hầu, tướng lĩnh bàn kế chống quân Nguyên Mông sắp xâm lược lần hai.',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: 'Thiếu niên hoàng tộc nào nổi tiếng với giai thoại bóp nát quả cam vì không được tham dự Hội nghị Bình Than?',
        dap_an_a: 'Trần Quốc Toản',
        dap_an_b: 'Trần Nhật Duật',
        dap_an_c: 'Trần Bình Trọng',
        dap_an_d: 'Trần Khánh Dư',
        dap_an_dung: 'A',
        giai_thich: 'Trần Quốc Toản vì còn nhỏ tuổi không được tham dự Hội nghị Bình Than nên uất ức bóp nát quả cam, sau đó tự lập đội quân với cờ thêu sáu chữ "Phá cường địch, báo hoàng ân".',
        do_kho: 'de',
    },
    {
        cau_hoi: 'Trần Bình Trọng nổi tiếng với câu nói khẳng khái nào khi bị quân Nguyên bắt?',
        dap_an_a: '"Đầu thần chưa rơi xuống đất, xin bệ hạ đừng lo"',
        dap_an_b: '"Ta thà làm ma nước Nam, chứ không thèm làm vương đất Bắc"',
        dap_an_c: '"Phá cường địch, báo hoàng ân"',
        dap_an_d: '"Sát Thát"',
        dap_an_dung: 'B',
        giai_thich: 'Trần Bình Trọng bị quân Nguyên bắt trong kháng chiến lần hai, đã khẳng khái đáp lại lời dụ hàng bằng câu nói nổi tiếng này trước khi bị giết.',
        do_kho: 'kho',
    },
    {
        cau_hoi: 'Thiền phái Trúc Lâm Yên Tử — dòng Phật giáo mang đậm bản sắc Đại Việt — do ai sáng lập?',
        dap_an_a: 'Trần Thái Tông',
        dap_an_b: 'Trần Thánh Tông',
        dap_an_c: 'Trần Nhân Tông',
        dap_an_d: 'Trần Anh Tông',
        dap_an_dung: 'C',
        giai_thich: 'Sau khi nhường ngôi, Trần Nhân Tông xuất gia tu hành tại Yên Tử và sáng lập Thiền phái Trúc Lâm.',
        do_kho: 'de',
    },
    {
        cau_hoi: 'Bộ quốc sử đầu tiên của Việt Nam, "Đại Việt Sử Ký", hoàn thành năm 1272 dưới thời Trần, do ai biên soạn?',
        dap_an_a: 'Lê Văn Hưu',
        dap_an_b: 'Nguyễn Trãi',
        dap_an_c: 'Lê Quý Đôn',
        dap_an_d: 'Trương Hán Siêu',
        dap_an_dung: 'A',
        giai_thich: 'Lê Văn Hưu hoàn thành bộ "Đại Việt Sử Ký" năm 1272, đặt nền móng cho nền sử học Việt Nam.',
        do_kho: 'kho',
    },
    {
        cau_hoi: 'Nhà giáo nào thời Trần dâng "Thất trảm sớ" xin vua chém bảy nịnh thần nhưng không được chấp thuận, sau đó từ quan về dạy học?',
        dap_an_a: 'Trương Hán Siêu',
        dap_an_b: 'Mạc Đĩnh Chi',
        dap_an_c: 'Chu Văn An',
        dap_an_d: 'Nguyễn Trung Ngạn',
        dap_an_dung: 'C',
        giai_thich: 'Chu Văn An dâng "Thất trảm sớ" thời Trần Dụ Tông, không được chấp thuận nên từ quan về dạy học, được tôn là "Vạn thế sư biểu".',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: 'Công chúa Huyền Trân được gả cho vua Chiêm Thành Chế Mân để đổi lấy vùng đất nào cho Đại Việt?',
        dap_an_a: 'Hai châu Ô, Lý (Thuận Hóa)',
        dap_an_b: 'Vùng đất Nghệ An',
        dap_an_c: 'Vùng đất Quảng Nam',
        dap_an_d: 'Vùng đất Bình Định',
        dap_an_dung: 'A',
        giai_thich: 'Năm 1306, vua Trần Anh Tông gả công chúa Huyền Trân cho Chế Mân, đổi lại Đại Việt nhận được hai châu Ô, Lý (vùng Thuận Hóa).',
        do_kho: 'trung-binh',
    },
    {
        cau_hoi: '"Hào khí Đông A" là cách nói chỉ tinh thần thời nào, và tên gọi này xuất phát từ đâu?',
        dap_an_a: 'Thời Lý, từ tên kinh đô Đông Đô',
        dap_an_b: 'Thời Trần, từ chữ Hán "Trần" (陳) chiết tự thành "Đông" và "A"',
        dap_an_c: 'Thời Lê, từ địa danh Đông Quan',
        dap_an_d: 'Thời Hồ, từ quốc hiệu Đại Ngu',
        dap_an_dung: 'B',
        giai_thich: 'Chữ Hán "Trần" (陳) được chiết tự gồm bộ "Đông" và chữ "A", từ đó có cách gọi "Hào khí Đông A" để chỉ tinh thần quật cường thời Trần.',
        do_kho: 'kho',
    },
    {
        cau_hoi: 'Nhà Trần kết thúc khi Trần Thiếu Đế nhường ngôi cho ai, vào năm nào?',
        dap_an_a: 'Hồ Quý Ly, năm 1400',
        dap_an_b: 'Lê Lợi, năm 1428',
        dap_an_c: 'Mạc Đăng Dung, năm 1527',
        dap_an_d: 'Nguyễn Huệ, năm 1788',
        dap_an_dung: 'A',
        giai_thich: 'Năm 1400, Trần Thiếu Đế bị Hồ Quý Ly ép nhường ngôi, kết thúc gần 175 năm trị vì của nhà Trần.',
        do_kho: 'de',
    },
];

async function insertQuestion(item) {
    await run(
        `INSERT INTO quiz_cau_hoi
         (chu_de, cau_hoi, dap_an_a, dap_an_b, dap_an_c, dap_an_d, dap_an_dung, giai_thich, do_kho, trang_thai)
         VALUES ('nha-tran', ?, ?, ?, ?, ?, ?, ?, ?, 'da-xuat-ban')`,
        [
            item.cau_hoi,
            item.dap_an_a,
            item.dap_an_b,
            item.dap_an_c,
            item.dap_an_d,
            item.dap_an_dung,
            item.giai_thich,
            item.do_kho,
        ]
    );
}

async function main() {
    await initializeDatabaseConnection();

    let added = 0;
    for (const item of CAU_HOI) {
        const existing = await get(
            "SELECT id FROM quiz_cau_hoi WHERE chu_de = 'nha-tran' AND cau_hoi = ?",
            [item.cau_hoi]
        );
        if (existing) {
            console.log(`Bo qua (da co): ${item.cau_hoi}`);
            continue;
        }
        await insertQuestion(item);
        added += 1;
    }

    console.log(`Da them ${added}/${CAU_HOI.length} cau hoi quiz chu de "nha-tran".`);
}

main()
    .catch((err) => { console.error(err); process.exitCode = 1; })
    .finally(async () => { if (db.getPool()) await db.getPool().end(); });
