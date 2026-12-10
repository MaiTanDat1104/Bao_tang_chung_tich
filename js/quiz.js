/* =========================================================
   quiz.js – Trắc nghiệm ôn tập
   - Mỗi lượt lấy ngẫu nhiên SO_CAU câu từ data/quiz.json, xáo trộn thứ tự đáp án
   - Chọn đáp án → hiện đúng/sai + giải thích
   - Cuối bài: điểm số, xem lại câu sai, làm lại
   - Lưu điểm cao nhất bằng localStorage
   ========================================================= */

const SO_CAU = 10;
const KHOA_DIEM_CAO = "btct-diem-cao-nhat";
const KY_TU = ["A", "B", "C", "D"];

const quiz = { kho: [], cauHoi: [], viTri: 0, diem: 0, cauSai: [], bangNguon: new Map() };

// Xáo trộn mảng (thuật toán Fisher–Yates), trả về mảng mới
function xaoTron(mang) {
  const a = [...mang];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function docDiemCao() {
  const d = LuuTru.doc(KHOA_DIEM_CAO, 0);
  return typeof d === "number" ? d : 0;
}

const khung = () => document.getElementById("quiz");

// Màn hình bắt đầu
function manHinhBatDau() {
  const diemCao = docDiemCao();
  khung().innerHTML = `
    <div class="card" style="text-align:center">
      <h2>Ôn tập kiến thức</h2>
      <p>Mỗi lượt gồm <strong>${Math.min(SO_CAU, quiz.kho.length)} câu</strong> lấy ngẫu nhiên từ kho ${quiz.kho.length} câu,
        về Bảo tàng Chứng tích chiến tranh và cuộc kháng chiến chống Mỹ, cứu nước.</p>
      <p class="muted">Điểm cao nhất của bạn: <strong>${diemCao}/${SO_CAU}</strong></p>
      <button type="button" class="btn" id="bat-dau">Bắt đầu làm bài</button>
    </div>`;
  document.getElementById("bat-dau").addEventListener("click", batDau);
}

// Bắt đầu lượt mới: chọn ngẫu nhiên câu hỏi, xáo đáp án
function batDau() {
  quiz.cauHoi = xaoTron(quiz.kho).slice(0, SO_CAU).map((c) => {
    const thuTu = xaoTron(c.dap_an.map((_, i) => i));
    return { ...c, dapAnXao: thuTu.map((i) => c.dap_an[i]), dungMoi: thuTu.indexOf(c.dung) };
  });
  quiz.viTri = 0;
  quiz.diem = 0;
  quiz.cauSai = [];
  hienCau();
}

// Hiển thị câu hỏi hiện tại
function hienCau() {
  const c = quiz.cauHoi[quiz.viTri];
  const tong = quiz.cauHoi.length;
  khung().innerHTML = `
    <div class="quiz-progress"><span>Câu ${quiz.viTri + 1}/${tong}</span><span>Điểm: ${quiz.diem}</span></div>
    <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${tong}" aria-valuenow="${quiz.viTri}">
      <span style="width:${(quiz.viTri / tong) * 100}%"></span></div>
    <div class="card">
      <h2 class="quiz-question" id="cau-hoi" tabindex="-1">${escapeHTML(c.cau_hoi)}</h2>
      <div class="options" role="group" aria-labelledby="cau-hoi">
        ${c.dapAnXao.map((d, i) => `
          <button type="button" class="option" data-i="${i}">
            <span class="opt-key">${KY_TU[i]}</span><span>${escapeHTML(d)}</span>
          </button>`).join("")}
      </div>
      <div id="phan-hoi" aria-live="polite"></div>
    </div>`;
  document.querySelectorAll(".option").forEach((nut) =>
    nut.addEventListener("click", () => chonDapAn(parseInt(nut.dataset.i, 10))));
  document.getElementById("cau-hoi").focus();
}

// Xử lý khi chọn đáp án: tô màu đúng/sai, hiện giải thích, nút câu tiếp
function chonDapAn(i) {
  const c = quiz.cauHoi[quiz.viTri];
  const dung = i === c.dungMoi;
  if (dung) quiz.diem++;
  else quiz.cauSai.push({ ...c, daChon: i });

  document.querySelectorAll(".option").forEach((nut, k) => {
    nut.disabled = true;
    if (k === c.dungMoi) nut.classList.add("correct");
    else if (k === i) nut.classList.add("wrong");
  });

  const laCuoi = quiz.viTri === quiz.cauHoi.length - 1;
  document.getElementById("phan-hoi").innerHTML = `
    <div class="feedback ${dung ? "ok" : "bad"}">
      <strong class="${dung ? "ok" : "bad"}">${dung ? "✔ Chính xác!" : `✘ Chưa đúng. Đáp án đúng: ${KY_TU[c.dungMoi]}`}</strong>
      <p style="margin:.3rem 0 0">${escapeHTML(c.giai_thich)}</p>
      <div class="cite">Nguồn:${taoDanhSachNguon(c.nguon, quiz.bangNguon)}</div>
    </div>
    <div class="quiz-actions">
      <button type="button" class="btn" id="tiep">${laCuoi ? "Xem kết quả" : "Câu tiếp theo →"}</button>
    </div>`;
  const tiep = document.getElementById("tiep");
  tiep.focus();
  tiep.addEventListener("click", () => {
    if (laCuoi) ketThuc();
    else { quiz.viTri++; hienCau(); }
  });
}

// Màn hình kết quả
function ketThuc() {
  const tong = quiz.cauHoi.length;
  const diemCu = docDiemCao();
  const kyLucMoi = quiz.diem > diemCu;
  if (kyLucMoi) LuuTru.ghi(KHOA_DIEM_CAO, quiz.diem);

  const nhanXet = quiz.diem === tong ? "Xuất sắc! Bạn trả lời đúng tất cả các câu."
    : quiz.diem >= tong * 0.8 ? "Rất tốt!"
    : quiz.diem >= tong * 0.5 ? "Khá tốt, hãy xem lại các câu sai nhé."
    : "Hãy đọc thêm phần Giới thiệu và Dòng thời gian rồi thử lại.";

  khung().innerHTML = `
    <div class="card" style="text-align:center">
      <h2 id="ket-qua" tabindex="-1">Kết quả</h2>
      <div class="score-big">${quiz.diem}/${tong}</div>
      <p>${nhanXet}</p>
      <p class="muted">${kyLucMoi ? "🎉 Kỷ lục mới!" : `Điểm cao nhất: ${diemCu}/${SO_CAU}`}</p>
      <div class="quiz-actions" style="justify-content:center">
        <button type="button" class="btn" id="lam-lai">Làm lại</button>
        ${quiz.cauSai.length ? `<a class="btn btn-outline" href="#xem-lai">Xem lại ${quiz.cauSai.length} câu sai</a>` : ""}
      </div>
    </div>
    ${quiz.cauSai.length ? `
      <section class="card" id="xem-lai" style="margin-top:1.2rem">
        <h2>Xem lại các câu sai</h2>
        ${quiz.cauSai.map((c, k) => `
          <div class="review-item">
            <p><strong>${k + 1}. ${escapeHTML(c.cau_hoi)}</strong></p>
            <p class="text-bad">Bạn chọn: ${escapeHTML(c.dapAnXao[c.daChon])}</p>
            <p class="text-ok">Đáp án đúng: ${escapeHTML(c.dapAnXao[c.dungMoi])}</p>
            <p class="muted">${escapeHTML(c.giai_thich)}</p>
          </div>`).join("")}
      </section>` : ""}`;
  document.getElementById("lam-lai").addEventListener("click", batDau);
  document.getElementById("ket-qua").focus();
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const [kho, bangNguon] = await Promise.all([taiJSON("data/quiz.json"), taiDanhMucNguon()]);
    quiz.kho = kho;
    quiz.bangNguon = bangNguon;
    manHinhBatDau();
  } catch (loi) {
    hienLoiTaiDuLieu(khung(), loi);
  }
});
