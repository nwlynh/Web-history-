const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const nhanVat = [
  {
    ten: "Trần Khánh Dư",
    mo_ta: "Nhân Huệ Vương, danh tướng thời Trần. Ông nổi tiếng với chiến thắng Vân Đồn, tiêu diệt đoàn thuyền lương của Trương Văn Hổ, góp phần quyết định vào thắng lợi của kháng chiến chống Nguyên lần 3.",
    nam_sinh: 1240,
    nam_mat: 1340,
    que_quan: "Chí Linh, Hải Dương",
    lat: 21.135,
    lng: 106.395
  },
  {
    ten: "Huyền Trân Công chúa",
    mo_ta: "Công chúa đời Trần, con gái vua Trần Thánh Tông. Bà đã hy sinh tình cảm cá nhân, gả cho vua Champa để thắt chặt tình bang giao và mở rộng lãnh thổ Đại Việt.",
    nam_sinh: 1287,
    nam_mat: 1340,
    que_quan: "Tức Mặc, Nam Định",
    lat: 20.446,
    lng: 106.174
  }
];

const suKien = [
  {
    nam_bat_dau: 1288,
    loai: "quan-su",
    ten: "Chiến thắng Vân Đồn",
    phu_de: "Tiêu diệt đoàn thuyền lương quân Nguyên",
    mo_ta: "Trần Khánh Dư chỉ huy quân dân đánh tan đoàn thuyền lương của Trương Văn Hổ tại Vân Đồn, khiến quân Nguyên rơi vào tình trạng thiếu lương thực trầm trọng.",
    ket_qua: "Làm suy yếu hoàn toàn khả năng tác chiến của quân Nguyên, buộc chúng phải rút lui.",
    lat: 21.018,
    lng: 107.411,
    vi_tri_mo_ta: "Vân Đồn (Quảng Ninh)"
  }
];

db.serialize(() => {
  const stmtNv = db.prepare(`INSERT OR REPLACE INTO nhan_vat (ten, mo_ta, nam_sinh, nam_mat, que_quan, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  nhanVat.forEach(nv => {
    stmtNv.run(nv.ten, nv.mo_ta, nv.nam_sinh, nv.nam_mat, nv.que_quan, nv.lat, nv.lng);
  });
  stmtNv.finalize();

  const stmtSk = db.prepare(`INSERT INTO su_kien (nam_bat_dau, loai, ten, phu_de, mo_ta, ket_qua, lat, lng, vi_tri_mo_ta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  suKien.forEach(sk => {
    stmtSk.run(sk.nam_bat_dau, sk.loai, sk.ten, sk.phu_de, sk.mo_ta, sk.ket_qua, sk.lat, sk.lng, sk.vi_tri_mo_ta);
  });
  stmtSk.finalize();

  console.log("Đã bổ sung dữ liệu lần 3 thành công!");
});

db.close();
