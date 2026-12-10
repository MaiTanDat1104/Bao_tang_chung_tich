/* =========================================================
   Kiểm thử bộ máy hỏi đáp:  node tools/kiem-thu-hoi-dap.js
   Mỗi dòng: [câu hỏi thử, mã câu trả lời mong đợi (null = phải báo "chưa có thông tin")]
   ========================================================= */
const path = require("path");
const { taoChiMuc, timCauTraLoi, NGUONG_DIEM } = require(path.join(__dirname, "../js/qa.js"));
const dsQA = require(path.join(__dirname, "../data/qa.json"));
const chiMuc = taoChiMuc(dsQA);

const CA_THU = [
  // Có dấu, đúng chính tả
  ["Bảo tàng được thành lập khi nào?", "ls-01"],
  ["Bảo tàng đã đổi tên mấy lần?", "ls-02"],
  ["Giá vé vào cửa bao nhiêu?", "tq-03"],
  ["Mấy giờ bảo tàng mở cửa?", "tq-02"],
  ["Nghị quyết 15 có nội dung gì?", "dg-02"],
  ["Hiệp định Paris ký ngày nào?", "dg-08"],
  ["Ngoài sân có máy bay xe tăng gì?", "tb-06"],
  ["Chuồng cọp là gì?", "nt-02"],
  ["Trẻ em có nên xem khu chất độc da cam không?", "dc-02"],
  ["Ý nghĩa của việc đổi tên từ tội ác sang chứng tích", "ls-05"],
  // Không dấu
  ["bao tang o dau", "tq-01"],
  ["sinh vien co duoc giam gia ve khong", "tq-04"],
  ["chien tranh dac biet la gi", "dg-04"],
  ["tet mau than 1968 y nghia", "dg-07"],
  ["dai hoi 3 de ra duong loi gi", "dg-01"],
  // Viết tắt / teencode
  ["btct thành lập năm nào", "ls-01"],
  ["mua vé onl dc ko", "tq-05"],
  ["dbp trên không là j", "dg-13"],
  ["có bn hiện vật", "tb-07"],
  // Sai chính tả nhẹ
  ["bảo tàng thàn lập khi nào", "ls-01"],
  ["giá vé bao nhiu", "tq-03"],
  ["chuong cob con dao", "nt-02"],
  ["việt nam hoá chiến tranh", "dg-06"],
  // Ngoài phạm vi → phải báo chưa có thông tin
  ["Giá vàng hôm nay bao nhiêu?", null],
  ["Thời tiết Hà Nội ngày mai", null],
  ["Bảo tàng có bán đồ ăn không?", null],
  ["Ai là giám đốc bảo tàng hiện nay?", null],
  ["Cách nấu phở bò", null],
  ["Bảo tàng có wifi không?", null],
  // Thêm câu đúng phạm vi
  ["Bảo tàng tên tiếng Anh là gì", "ls-09"],
  ["năm 2025 có bao nhiêu khách", "ls-11"],
  ["30/4/1975", "dg-09"],
  ["máy chém", "nt-03"],
  ["INMP là gì", "ls-06"],
  ["bài học kinh nghiệm kháng chiến chống mỹ", "dg-11"],
  ["vì yêu thương là chiến thắng", "ls-08"],
  ["gần bảo tàng có gì chơi", "tq-06"]
];

let dat = 0;
CA_THU.forEach(([cau, mongDoi]) => {
  const kq = timCauTraLoi(cau, chiMuc);
  const top = kq[0];
  const traVe = top && top.diem >= NGUONG_DIEM ? top.qa.id : null;
  const ok = traVe === mongDoi;
  if (ok) dat++;
  const diem = top ? top.diem.toFixed(2) : "-";
  const nhi = kq[1] ? `${kq[1].qa.id}:${kq[1].diem.toFixed(2)}` : "";
  console.log(`${ok ? "✔" : "✘"} [${diem}] ${cau}  →  ${traVe ?? "(không có)"}${ok ? "" : `  (mong đợi ${mongDoi ?? "không có"})`}   | hạng 2 ${nhi}`);
});
console.log(`\nĐạt ${dat}/${CA_THU.length} (ngưỡng ${NGUONG_DIEM})`);
process.exit(dat === CA_THU.length ? 0 : 1);
