const { get, run } = require('../config/database');
const EventModel = require('./EventModel');

const SAMPLE_EVENTS = [
    {
        nam_bat_dau: 1225,
        nam_ket_thuc: 1225,
        loai: 'chinh-tri',
        ten: 'Thành lập nhà Trần',
        phu_de: 'Thăng Long · Năm Ất Dậu',
        mo_ta: 'Lý Chiêu Hoàng nhường ngôi cho Trần Cảnh, mở đầu triều đại Trần kéo dài gần 200 năm. Sự kiện đánh dấu bước ngoặt từ nhà Lý sang nhà Trần với chính sách đoàn kết dân tộc và chuẩn bị cho các cuộc kháng chiến lớn sau này.',
        ket_qua: 'Nhà Trần chính thức lên ngôi, mở kỷ nguyên mới cho Đại Việt.',
        lat: 21.0285,
        lng: 105.8542,
        vi_tri_mo_ta: 'Thăng Long (Hà Nội)',
        nguon: 'Đại Việt Sử Ký Toàn Thư',
        tags: ['nha-tran', 'chinh-tri'],
        trang_thai: 'da-xuat-ban',
        nv: [{ ten: 'Trần Thái Tông', vai_tro: 'Vua khai quốc' }],
        subbattles: [],
    },
    {
        nam_bat_dau: 1258,
        nam_ket_thuc: 1258,
        loai: 'quan-su',
        ten: 'Trận Đồng Bộ Đài',
        phu_de: 'Thanh Hóa · Năm Mậu Ngọ',
        mo_ta: 'Quân Nguyên Mông tiến vào Đại Việt lần thứ nhất. Quân Trần dùng chiến thuật du kích, cắt nguồn tiếp tế khiến quân Nguyên phải rút lui.',
        ket_qua: 'Đại Việt đẩy lùi quân xâm lược lần đầu.',
        lat: 19.8,
        lng: 105.77,
        vi_tri_mo_ta: 'Thanh Hóa',
        nguon: 'Đại Việt Sử Ký Toàn Thư',
        tags: ['khang-nguyen', 'nha-tran'],
        trang_thai: 'da-xuat-ban',
        nv: [{ ten: 'Trần Hưng Đạo', vai_tro: 'Chỉ huy' }],
        subbattles: [],
    },
    {
        nam_bat_dau: 1288,
        nam_ket_thuc: 1288,
        loai: 'quan-su',
        ten: 'Trận Bạch Đằng — Đại phá quân Nguyên',
        phu_de: 'Quảng Ninh · Tháng 3 năm Mậu Tý',
        mo_ta: 'Trần Hưng Đạo chỉ huy quân Đại Việt đánh bại quân Nguyên Mông lần thứ ba. Cọc gỗ được cắm dưới lòng sông Bạch Đằng khiến thuyền địch vỡ tan, chấm dứt hoàn toàn tham vọng xâm lược của nhà Nguyên.',
        ket_qua: 'Đại thắng, quân Nguyên rút khỏi Đại Việt.',
        lat: 20.9333,
        lng: 106.9167,
        vi_tri_mo_ta: 'Sông Bạch Đằng, Quảng Ninh',
        nguon: 'Đại Việt Sử Ký Toàn Thư',
        tags: ['bach-dang', 'tran-hung-dao', 'khang-nguyen'],
        trang_thai: 'da-xuat-ban',
        nv: [
            { ten: 'Trần Hưng Đạo', vai_tro: 'Đại nguyên soái' },
            { ten: 'Trần Nhân Tông', vai_tro: 'Vua tại triều' },
        ],
        subbattles: [
            { date: 'Tháng 3/1288', title: 'Phục kích trên sông', result: 'win', note: 'Cọc gỗ nhô lên khi thủy triều rút' },
            { date: 'Tháng 3/1288', title: 'Đuổi địch ra biển', result: 'win', note: 'Quân Nguyên tan rã hoàn toàn' },
        ],
    },
    {
        nam_bat_dau: 1285,
        nam_ket_thuc: 1285,
        loai: 'ngoai-giao',
        ten: 'Chiến dịch Vạn Kiếp — Hội nghị giữa hai triều',
        phu_de: 'Hải Dương',
        mo_ta: 'Sau các trận đánh, nhà Trần vừa kháng chiến vừa duy trì quan hệ ngoại giao, thể hiện sự linh hoạt trong đối sách với nhà Nguyên.',
        ket_qua: 'Củng cố thế đối đầu và chuẩn bị cho trận Bạch Đằng 1288.',
        lat: 20.723,
        lng: 106.347,
        vi_tri_mo_ta: 'Vạn Kiếp, Hải Dương',
        nguon: 'Đại Việt Sử Ký Toàn Thư',
        tags: ['ngoai-giao', 'nha-tran'],
        trang_thai: 'da-xuat-ban',
        nv: [],
        subbattles: [],
    },
    {
        nam_bat_dau: 1400,
        nam_ket_thuc: 1400,
        loai: 'chinh-tri',
        ten: 'Nhường ngôi — Kết thúc nhà Trần',
        phu_de: 'Thăng Long',
        mo_ta: 'Trần Thiếu Đế nhường ngôi cho Hồ Quý Ly, đánh dấu sự chuyển giao quyền lực sang nhà Hồ và kết thúc triều Trần.',
        ket_qua: 'Nhà Trần kết thúc sau gần 175 năm tồn tại.',
        lat: 21.0285,
        lng: 105.8542,
        vi_tri_mo_ta: 'Thăng Long',
        nguon: 'Đại Việt Sử Ký Toàn Thư',
        tags: ['nha-tran', 'chinh-tri'],
        trang_thai: 'da-xuat-ban',
        nv: [],
        subbattles: [],
    },
];

const SAMPLE_CHARACTERS = [
    {
        ten: 'Trần Hưng Đạo',
        mo_ta: 'Danh tướng kiệt xuất của nhà Trần, chỉ huy ba lần đại phá quân Nguyên Mông. Ông được tôn vinh là biểu tượng tinh thần kháng chiến của dân tộc Việt Nam.',
        nam_sinh: 1228,
        nam_mat: 1300,
        que_quan: 'Vạn Kiếp, Hải Dương',
        lat: 20.723,
        lng: 106.347,
    },
    {
        ten: 'Trần Thái Tông',
        mo_ta: 'Vị vua khai quốc nhà Trần, có công củng cố nền tảng chính trị và quân sự cho triều đại mới.',
        nam_sinh: 1218,
        nam_mat: 1277,
        que_quan: 'Thăng Long',
        lat: 21.0285,
        lng: 105.8542,
    },
    {
        ten: 'Trần Nhân Tông',
        mo_ta: 'Vua Trần thời bình thiên hạ, sau khi nhường ngôi đã sáng lập Thiền phái Trúc Lâm Yên Tử, góp phần hình thành bản sắc văn hóa Việt.',
        nam_sinh: 1258,
        nam_mat: 1308,
        que_quan: 'Thăng Long',
        lat: 21.0285,
        lng: 105.8542,
    },
];

async function seedSampleData() {
    const count = await get('SELECT COUNT(*) AS total FROM su_kien');
    if (count && count.total > 0) return;

    console.log('Dang nap du lieu mau (su kien nha Tran)...');

    for (const character of SAMPLE_CHARACTERS) {
        await run(
            `INSERT IGNORE INTO nhan_vat (ten, mo_ta, nam_sinh, nam_mat, que_quan, lat, lng)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [character.ten, character.mo_ta, character.nam_sinh, character.nam_mat,
                character.que_quan, character.lat, character.lng]
        );
    }

    for (const event of SAMPLE_EVENTS) {
        await EventModel.create(event);
    }

    console.log(`Da nap ${SAMPLE_EVENTS.length} su kien mau.`);
}

module.exports = { seedSampleData };
