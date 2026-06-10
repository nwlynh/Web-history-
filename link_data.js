const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const links = [
  { sk_ten: "Trần Cảnh lên ngôi vua", nv_ten: "Trần Thủ Độ", vai_tro: "Người dàn xếp" },
  { sk_ten: "Trần Cảnh lên ngôi vua", nv_ten: "Trần Thái Tông", vai_tro: "Vua lên ngôi" },
  { sk_ten: "Chiến thắng Đông Bộ Đầu", nv_ten: "Trần Thái Tông", vai_tro: "Chỉ huy tối cao" },
  { sk_ten: "Chiến thắng Đông Bộ Đầu", nv_ten: "Trần Thủ Độ", vai_tro: "Thái sư" },
  { sk_ten: "Hội nghị Bình Than", nv_ten: "Trần Nhân Tông", vai_tro: "Chủ trì" },
  { sk_ten: "Hội nghị Bình Than", nv_ten: "Trần Hưng Đạo", vai_tro: "Quốc công tiết chế" },
  { sk_ten: "Hội nghị Bình Than", nv_ten: "Trần Quang Khải", vai_tro: "Thượng tướng Thái sư" },
  { sk_ten: "Hội nghị Diên Hồng", nv_ten: "Trần Nhân Tông", vai_tro: "Chủ trì" },
  { sk_ten: "Trận Hàm Tử", nv_ten: "Trần Nhật Duật", vai_tro: "Chỉ huy chính" },
  { sk_ten: "Đại thắng sông Bạch Đằng", nv_ten: "Trần Hưng Đạo", vai_tro: "Tổng chỉ huy" },
  { sk_ten: "Đại thắng sông Bạch Đằng", nv_ten: "Phạm Ngũ Lão", vai_tro: "Danh tướng" },
  { sk_ten: "Đại thắng sông Bạch Đằng", nv_ten: "Yết Kiêu", vai_tro: "Gia tướng" },
  { sk_ten: "Hồ Quý Ly phế Trần lập Hồ", nv_ten: "Hồ Quý Ly", vai_tro: "Người thực hiện" }
];

db.serialize(() => {
  links.forEach(link => {
    db.get("SELECT id FROM su_kien WHERE ten = ?", [link.sk_ten], (err, sk) => {
      if (sk) {
        db.get("SELECT id FROM nhan_vat WHERE ten = ?", [link.nv_ten], (err, nv) => {
          if (nv) {
            db.run("INSERT OR IGNORE INTO sk_nv (sk_id, nv_id, vai_tro) VALUES (?, ?, ?)", [sk.id, nv.id, link.vai_tro]);
          }
        });
      }
    });
  });
  console.log("Đã tạo liên kết sự kiện - nhân vật thành công!");
});
