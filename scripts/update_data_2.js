const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const nhanVat = [
  {
    ten: "Trần Quang Khải",
    mo_ta: "Thượng tướng Thái sư, nhà quân sự, nhà ngoại giao và nhà thơ lớn thời Trần. Ông có công lớn trong kháng chiến chống Nguyên Mông lần 2 và 3, là tác giả bài thơ 'Tụng giá hoàn kinh sư' nổi tiếng.",
    nam_sinh: 1241,
    nam_mat: 1294,
    que_quan: "Tức Mặc, Nam Định",
    lat: 20.446,
    lng: 106.174
  },
  {
    ten: "Trần Nhật Duật",
    mo_ta: "Hoàng tử, danh tướng thời Trần, nổi tiếng với sự hiểu biết sâu rộng về ngôn ngữ và văn hóa các dân tộc. Ông là người chỉ huy chiến thắng Hàm Tử lừng lẫy.",
    nam_sinh: 1255,
    nam_mat: 1330,
    que_quan: "Tức Mặc, Nam Định",
    lat: 20.446,
    lng: 106.174
  },
  {
    ten: "Trần Quốc Toản",
    mo_ta: "Hoài Văn Hầu, vị anh hùng trẻ tuổi nổi tiếng với điển tích bóp nát quả cam vì không được dự bàn việc quân. Ông đã tự chiêu mộ quân đội, lập nên lá cờ thêu sáu chữ vàng 'Phá cường địch, báo hoàng ân'.",
    nam_sinh: 1267,
    nam_mat: 1285,
    que_quan: "Tức Mặc, Nam Định",
    lat: 20.446,
    lng: 106.174
  },
  {
    ten: "Hồ Quý Ly",
    mo_ta: "Vị vua sáng lập nhà Hồ, trước đó là một đại thần quyền lực cuối đời Trần. Ông đã thực hiện nhiều cuộc cải cách táo bạo về kinh tế, giáo dục và quân sự.",
    nam_sinh: 1336,
    nam_mat: 1407,
    que_quan: "Quỳnh Lưu, Nghệ An",
    lat: 19.126,
    lng: 105.651
  },
  {
    ten: "Lê Văn Hưu",
    mo_ta: "Nhà sử học đầu tiên của Việt Nam, tác giả bộ 'Đại Việt sử ký' - bộ quốc sử đầu tiên của nước ta.",
    nam_sinh: 1230,
    nam_mat: 1322,
    que_quan: "Thiệu Hóa, Thanh Hóa",
    lat: 19.866,
    lng: 105.666
  },
  {
    ten: "Mạc Đĩnh Chi",
    mo_ta: "Trạng nguyên nổi tiếng thời Trần, được mệnh danh là 'Lưỡng quốc Trạng nguyên' (Trạng nguyên hai nước) nhờ tài năng và đức độ khi đi sứ phương Bắc.",
    nam_sinh: 1272,
    nam_mat: 1346,
    que_quan: "Nam Sách, Hải Dương",
    lat: 20.990,
    lng: 106.330
  }
];

const suKien = [
  {
    nam_bat_dau: 1282,
    loai: "chinh-tri",
    ten: "Hội nghị Bình Than",
    phu_de: "Bàn kế hoạch kháng chiến chống Nguyên",
    mo_ta: "Vua Trần Nhân Tông triệu tập các vương hầu, quan lại tại bến Bình Than để bàn kế sách đánh giặc khi quân Nguyên đe dọa xâm lược lần thứ hai.",
    ket_qua: "Thống nhất ý chí kháng chiến, bổ nhiệm Trần Quốc Tuấn làm Quốc công tiết chế.",
    lat: 21.077,
    lng: 106.287,
    vi_tri_mo_ta: "Bến Bình Than (Gia Bình, Bắc Ninh)"
  },
  {
    nam_bat_dau: 1284,
    loai: "chinh-tri",
    ten: "Hội nghị Diên Hồng",
    phu_de: "Sức mạnh từ sự đồng lòng của muôn dân",
    mo_ta: "Vua Trần Nhân Tông triệu tập các bậc bô lão trong cả nước về điện Diên Hồng để hỏi kế đánh giặc. Khi vua hỏi 'Nên hòa hay nên đánh?', các bô lão đồng thanh hô vang: 'ĐÁNH!'.",
    ket_qua: "Khơi dậy tinh thần yêu nước và quyết tâm kháng chiến của toàn dân tộc.",
    lat: 21.028,
    lng: 105.854,
    vi_tri_mo_ta: "Điện Diên Hồng, Thăng Long (Hà Nội)"
  },
  {
    nam_bat_dau: 1288,
    loai: "quan-su",
    ten: "Đại thắng sông Bạch Đằng",
    phu_de: "Trận quyết chiến chiến lược tiêu diệt hoàn toàn quân Nguyên Mông",
    mo_ta: "Dưới sự chỉ huy của Trần Hưng Đạo, quân dân nhà Trần đã sử dụng chiến thuật cọc gỗ đóng dưới lòng sông để tiêu diệt toàn bộ hạm đội thuyền của Ô Mã Nhi khi chúng rút lui.",
    ket_qua: "Tiêu diệt hoàn toàn ý chí xâm lược Đại Việt của đế chế Nguyên Mông.",
    lat: 20.942,
    lng: 106.772,
    vi_tri_mo_ta: "Sông Bạch Đằng (Quảng Ninh/Hải Phòng)"
  },
  {
    nam_bat_dau: 1400,
    loai: "chinh-tri",
    ten: "Hồ Quý Ly phế Trần lập Hồ",
    phu_de: "Sự kết thúc của vương triều Trần",
    mo_ta: "Hồ Quý Ly phế truất Trần Thiếu Đế, tự lên làm vua, đổi tên nước là Đại Ngu, đóng đô ở Tây Đô (Thanh Hóa).",
    ket_qua: "Vương triều Trần chính thức kết thúc sau 175 năm tồn tại.",
    lat: 20.078,
    lng: 105.603,
    vi_tri_mo_ta: "Thành Nhà Hồ (Vĩnh Lộc, Thanh Hóa)"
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

  console.log("Đã bổ sung thêm dữ liệu thành công!");
});

db.close();
