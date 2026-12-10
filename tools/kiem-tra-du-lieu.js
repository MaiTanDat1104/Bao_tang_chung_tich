/* =========================================================
   Công cụ kiểm tra dữ liệu (chạy bằng Node.js, không cần cài thêm gì):
     node tools/kiem-tra-du-lieu.js
   - Kiểm tra mọi mã nguồn, mã ảnh, câu liên quan đều tồn tại
   - Kiểm tra đáp án trắc nghiệm hợp lệ
   - Kiểm tra file ảnh của album, chuyên đề, dòng thời gian, nguồn ảnh có tồn tại
   - Sinh lại file assets/img/DANH-SACH-ANH.md (danh sách ảnh cần chụp)
   ========================================================= */
const fs = require("fs");
const path = require("path");

const goc = path.join(__dirname, "..");
const doc = (f) => JSON.parse(fs.readFileSync(path.join(goc, f), "utf8"));

const nguon = doc("data/sources.json");
const anh = doc("data/anh.json");
const qa = doc("data/qa.json");
const quiz = doc("data/quiz.json");
const timeline = doc("data/timeline.json");
const album = doc("data/album.json");
const chuyenDe = doc("data/chuyen-de.json");
const nguonAnh = doc("data/nguon-anh.json");
const coFile = (f) => fs.existsSync(path.join(goc, f));

const maNguon = new Set(nguon.map((n) => n.id));
const maAnh = new Set(anh.map((a) => a.id));
const maQA = new Set(qa.map((q) => q.id));
const loi = [];

// Kiểm tra trùng mã
[["nguồn", nguon], ["ảnh", anh], ["Q&A", qa], ["trắc nghiệm", quiz]].forEach(([ten, ds]) => {
  const daGap = new Set();
  ds.forEach((x) => { if (daGap.has(x.id)) loi.push(`Trùng mã ${ten}: ${x.id}`); daGap.add(x.id); });
});

// Q&A: nguồn, ảnh, câu liên quan
qa.forEach((q) => {
  if (!q.nguon || q.nguon.length === 0) loi.push(`${q.id}: thiếu nguồn`);
  (q.nguon || []).forEach((n) => { if (!maNguon.has(n)) loi.push(`${q.id}: nguồn không tồn tại "${n}"`); });
  if (q.anh && !maAnh.has(q.anh)) loi.push(`${q.id}: ảnh không tồn tại "${q.anh}"`);
  (q.lien_quan || []).forEach((l) => { if (!maQA.has(l)) loi.push(`${q.id}: câu liên quan không tồn tại "${l}"`); });
});

// Trắc nghiệm
quiz.forEach((c) => {
  if (c.dap_an.length !== 4) loi.push(`${c.id}: phải có đúng 4 đáp án`);
  if (!(c.dung >= 0 && c.dung < c.dap_an.length)) loi.push(`${c.id}: chỉ số đáp án đúng không hợp lệ`);
  (c.nguon || []).forEach((n) => { if (!maNguon.has(n)) loi.push(`${c.id}: nguồn không tồn tại "${n}"`); });
});

// Dòng thời gian
timeline.forEach((t) => {
  if (!["dang", "bao-tang"].includes(t.loai)) loi.push(`Mốc ${t.ngay}: loai không hợp lệ`);
  if (t.anh && !maAnh.has(t.anh)) loi.push(`Mốc ${t.ngay}: ảnh không tồn tại "${t.anh}"`);
  (t.nguon || []).forEach((n) => { if (!maNguon.has(n)) loi.push(`Mốc ${t.ngay}: nguồn không tồn tại "${n}"`); });
  if (t.hinh && !coFile(t.hinh)) loi.push(`Mốc ${t.ngay}: thiếu file ảnh ${t.hinh}`);
});

// Album ảnh nhóm chụp và chuyên đề
const maCD = new Set(chuyenDe.map((c) => c.id));
album.forEach((a) => {
  if (!coFile(a.file)) loi.push(`Album: thiếu file ${a.file}`);
  if (a.chuyen_de && !maCD.has(a.chuyen_de)) loi.push(`Album ${a.file}: chuyên đề không tồn tại "${a.chuyen_de}"`);
});
chuyenDe.forEach((c) => {
  [c.anh_bia, ...(c.anh_them || []).map((a) => a.file)].forEach((f) => {
    if (!coFile(f)) loi.push(`Chuyên đề ${c.id}: thiếu file ${f}`);
  });
  (c.cau_hoi || []).forEach((q) => { if (!maQA.has(q)) loi.push(`Chuyên đề ${c.id}: câu hỏi không tồn tại "${q}"`); });
});
nguonAnh.forEach((a) => { if (!coFile(a.file)) loi.push(`Nguồn ảnh: thiếu file ${a.file}`); });

// Thống kê
const theoChuDe = {};
qa.forEach((q) => { theoChuDe[q.chu_de] = (theoChuDe[q.chu_de] || 0) + 1; });
console.log(`Q&A: ${qa.length} câu`, theoChuDe);
console.log(`Trắc nghiệm: ${quiz.length} câu · Dòng thời gian: ${timeline.length} mốc · Nguồn: ${nguon.length} · Ảnh: ${anh.length}`);
console.log(`Album: ${album.length} ảnh · Chuyên đề: ${chuyenDe.length} · Ảnh lấy từ mạng: ${nguonAnh.length}`);

// ---------- Sinh danh sách ảnh cần chụp ----------
// Ảnh dùng ở trang Giới thiệu / Nhóm / Tham quan (khai báo cố định tại đây)
const dungOTrang = {
  "mat-tien": ["Giới thiệu (ảnh đầu trang)", "Tham quan"],
  "pano-lich-su": ["Giới thiệu – Lịch sử hình thành"],
  "so-do-tang": ["Giới thiệu – Các chuyên đề"],
  "phong-vien-hy-sinh": ["Giới thiệu – thẻ chuyên đề"],
  "chien-tranh-hoa-binh": ["Giới thiệu – thẻ chuyên đề"],
  "da-cam": ["Giới thiệu – thẻ chuyên đề"],
  "chuong-cop": ["Giới thiệu – thẻ chuyên đề"],
  "the-gioi-ung-ho": ["Giới thiệu – thẻ chuyên đề"],
  "chung-tich-toi-ac": ["Giới thiệu – thẻ chuyên đề"],
  "ngoai-troi-may-bay": ["Giới thiệu – Khu ngoài trời"],
  "ngoai-troi-xe-tang": ["Giới thiệu – Khu ngoài trời"],
  "bien-so-nha": ["Tham quan"],
  "nhom-tham-quan": ["Nhóm – Quá trình thực hiện"]
};

const dong = [
  "# Danh sách ảnh cần chụp",
  "",
  "> File này được sinh tự động bởi `node tools/kiem-tra-du-lieu.js` từ `data/anh.json`. Muốn sửa, hãy sửa `anh.json` rồi chạy lại lệnh.",
  "",
  "## Cách làm",
  "1. Chụp ảnh khi tham quan thực tế, **chụp ngang** (tỉ lệ 4:3 hoặc 3:2).",
  "2. Đổi tên file **đúng như cột \"Tên file\"** rồi chép vào thư mục `assets/img/`. Website tự hiện ảnh; nếu chưa có file, web hiện khung ảnh trống.",
  "3. Nên giảm dung lượng ảnh xuống dưới ~400 KB (chiều ngang khoảng 1200px), ví dụ dùng squoosh.app.",
  "4. Nhờ bảo tàng xác nhận **quy định chụp ảnh** trước khi chụp.",
  "",
  "## Nguyên tắc tôn trọng",
  "- Không chụp cận nạn nhân, mẫu vật ở khu chất độc da cam và các ảnh thương vong. Chỉ chụp bảng tên chuyên đề hoặc toàn cảnh.",
  "- Không chụp rõ mặt khách tham quan khác.",
  "- Ảnh trưng bày là tác phẩm của các phóng viên. Khi đưa lên web, ghi chú thích \"Ảnh nhóm chụp tại Bảo tàng Chứng tích chiến tranh\".",
  "",
  "## Danh sách",
  "",
  "| # | Ưu tiên | Tên file | Nội dung cần chụp | Vị trí | Dùng ở |",
  "|---|---|---|---|---|---|"
];
const thuTu = { "Cao": 0, "Trung bình": 1, "Thấp": 2 };
[...anh].sort((a, b) => thuTu[a.uu_tien] - thuTu[b.uu_tien]).forEach((a, i) => {
  const cauHoi = qa.filter((q) => q.anh === a.id).map((q) => q.id);
  const noiDung = [...(dungOTrang[a.id] || []), ...(cauHoi.length ? [`Q&A: ${cauHoi.join(", ")}`] : [])];
  const tenFile = path.basename(a.file);
  const coSan = fs.existsSync(path.join(goc, a.file)) ? " ✅" : "";
  dong.push(`| ${i + 1} | ${a.uu_tien} | \`${tenFile}\`${coSan} | **${a.tieu_de}**: ${a.can_chup} | ${a.vi_tri} | ${noiDung.join("; ") || "—"} |`);
});
dong.push("", "✅ = đã có file trong `assets/img/`.", "");
fs.writeFileSync(path.join(goc, "assets/img/DANH-SACH-ANH.md"), dong.join("\n"), "utf8");
console.log("Đã sinh assets/img/DANH-SACH-ANH.md");

if (loi.length) {
  console.error(`\n${loi.length} LỖI:\n- ` + loi.join("\n- "));
  process.exit(1);
}
console.log("\nKhông có lỗi dữ liệu.");
