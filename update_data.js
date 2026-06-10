const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const nhanVat = [
  {
    ten: "Trần Thủ Độ",
    mo_ta: "Thái sư triều Trần, người đóng vai trò quan trọng nhất trong việc thành lập nhà Trần. Ông là người quyết đoán, mưu lược, đã dàn xếp cuộc chuyển giao quyền lực từ nhà Lý sang nhà Trần.",
    nam_sinh: 1194,
    nam_mat: 1264,
    que_quan: "Hưng Hà, Thái Bình",
    lat: 20.575,
    lng: 106.216
  },
  {
    ten: "Trần Thái Tông",
    mo_ta: "Vị vua đầu tiên của nhà Trần. Ông không chỉ là một nhà chính trị lỗi lạc mà còn là một thiền sư, tác giả của 'Khóa hư lục'.",
    nam_sinh: 1218,
    nam_mat: 1277,
    que_quan: "Tức Mặc, Nam Định",
    lat: 20.446,
    lng: 106.174
  },
  {
    ten: "Trần Hưng Đạo",
    mo_ta: "Quốc công tiết chế, anh hùng dân tộc, người lãnh đạo quân dân Đại Việt ba lần đánh bại quân Nguyên Mông. Ông để lại những tác phẩm bất hủ như 'Hịch tướng sĩ', 'Binh thư yếu lược'.",
    nam_sinh: 1228,
    nam_mat: 1300,
    que_quan: "Kiếp Bạc, Hải Dương",
    lat: 21.133,
    lng: 106.416
  },
  {
    ten: "Trần Nhân Tông",
    mo_ta: "Vị vua anh minh, người lãnh đạo kháng chiến chống Nguyên Mông lần 2 và 3. Sau khi nhường ngôi, ông sáng lập ra Thiền phái Trúc Lâm Yên Tử.",
    nam_sinh: 1258,
    nam_mat: 1308,
    que_quan: "Tức Mặc, Nam Định",
    lat: 20.446,
    lng: 106.174
  },
  {
    ten: "Phạm Ngũ Lão",
    mo_ta: "Danh tướng lừng lẫy đời Trần, xuất thân nông dân. Ông có công lớn trong các cuộc kháng chiến chống Nguyên Mông và các cuộc dẹp loạn biên giới.",
    nam_sinh: 1255,
    nam_mat: 1320,
    que_quan: "Phù Ủng, Hưng Yên",
    lat: 20.844,
    lng: 106.126
  },
  {
    ten: "Chu Văn An",
    mo_ta: "Nhà giáo, nhà thơ, đại diện cho tiết tháo cao thượng của trí thức Việt Nam. Ông nổi tiếng với việc dâng 'Thất trảm sớ' xin chém 7 nịnh thần.",
    nam_sinh: 1292,
    nam_mat: 1370,
    que_quan: "Thanh Trì, Hà Nội",
    lat: 20.941,
    lng: 105.819
  },
  {
    ten: "Yết Kiêu",
    mo_ta: "Gia tướng thân tín của Trần Hưng Đạo, nổi tiếng với khả năng bơi lội và lặn nước tài tình, đã thực hiện nhiều cuộc đánh đắm thuyền chiến của quân Nguyên.",
    nam_sinh: 1242,
    nam_mat: 1303,
    que_quan: "Gia Lộc, Hải Dương",
    lat: 20.890,
    lng: 106.290
  }
];

const suKien = [
  {
    nam_bat_dau: 1226,
    loai: "chinh-tri",
    ten: "Trần Cảnh lên ngôi vua",
    phu_de: "Thành lập triều đại nhà Trần",
    mo_ta: "Sau khi Lý Chiêu Hoàng nhường ngôi, Trần Cảnh (Trần Thái Tông) chính thức lên ngôi, mở đầu cho triều đại nhà Trần kéo dài 175 năm.",
    ket_qua: "Nhà Trần chính thức thay thế nhà Lý cai trị Đại Việt.",
    lat: 21.028,
    lng: 105.854,
    vi_tri_mo_ta: "Thăng Long (Hà Nội)"
  },
  {
    nam_bat_dau: 1230,
    loai: "phap-luat-hanh-chinh",
    ten: "Ban hành Quốc triều hình luật",
    phu_de: "Bộ luật đầu tiên của nhà Trần",
    mo_ta: "Nhà Trần ban hành bộ luật mới nhằm ổn định xã hội và tăng cường quản lý hành chính.",
    ket_qua: "Đặt nền móng pháp lý vững chắc cho vương triều.",
    lat: 21.028,
    lng: 105.854,
    vi_tri_mo_ta: "Thăng Long (Hà Nội)"
  },
  {
    nam_bat_dau: 1258,
    loai: "quan-su",
    ten: "Chiến thắng Đông Bộ Đầu",
    phu_de: "Giải phóng Thăng Long lần thứ nhất",
    mo_ta: "Quân dân nhà Trần phản công quét sạch quân Nguyên Mông khỏi Thăng Long, kết thúc cuộc kháng chiến lần thứ nhất.",
    ket_qua: "Quân Nguyên Mông đại bại, rút chạy về nước.",
    lat: 21.033,
    lng: 105.858,
    vi_tri_mo_ta: "Đông Bộ Đầu (Hà Nội)"
  },
  {
    nam_bat_dau: 1285,
    loai: "quan-su",
    ten: "Trận Hàm Tử",
    phu_de: "Chiến thắng lừng lẫy của Trần Nhật Duật",
    mo_ta: "Chiến thắng quan trọng mở màn cho đợt phản công lớn của quân dân nhà Trần trong kháng chiến lần 2.",
    ket_qua: "Phá tan đạo quân thủy bộ của Toa Đô.",
    lat: 20.844,
    lng: 105.972,
    vi_tri_mo_ta: "Khoái Châu, Hưng Yên"
  },
  {
    nam_bat_dau: 1306,
    loai: "ngoai-giao",
    ten: "Huyền Trân Công chúa về Chămpa",
    phu_de: "Cuộc hôn nhân chính trị mang về châu Ô, châu Lý",
    mo_ta: "Huyền Trân công chúa gả cho vua Chămpa là Chế Mân để đổi lấy vùng đất châu Ô và châu Lý.",
    ket_qua: "Mở rộng lãnh thổ về phía Nam (nay là vùng Quảng Trị, Thừa Thiên Huế).",
    lat: 16.463,
    lng: 107.592,
    vi_tri_mo_ta: "Châu Ô, Châu Lý (miền Trung)"
  }
];

db.serialize(() => {
  // Cập nhật nhân vật
  const stmtNv = db.prepare(`INSERT OR REPLACE INTO nhan_vat (ten, mo_ta, nam_sinh, nam_mat, que_quan, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  nhanVat.forEach(nv => {
    stmtNv.run(nv.ten, nv.mo_ta, nv.nam_sinh, nv.nam_mat, nv.que_quan, nv.lat, nv.lng);
  });
  stmtNv.finalize();

  // Cập nhật sự kiện
  const stmtSk = db.prepare(`INSERT INTO su_kien (nam_bat_dau, loai, ten, phu_de, mo_ta, ket_qua, lat, lng, vi_tri_mo_ta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  suKien.forEach(sk => {
    stmtSk.run(sk.nam_bat_dau, sk.loai, sk.ten, sk.phu_de, sk.mo_ta, sk.ket_qua, sk.lat, sk.lng, sk.vi_tri_mo_ta);
  });
  stmtSk.finalize();

  console.log("Đã cập nhật dữ liệu thành công!");
});

db.close();
