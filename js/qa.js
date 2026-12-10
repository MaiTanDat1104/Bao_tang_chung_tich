/* =========================================================
   qa.js – Tìm câu trả lời cho câu hỏi của người dùng
   Gồm 2 phần:
   (A) Bộ máy so khớp (không phụ thuộc trình duyệt, chạy được cả bằng Node để kiểm thử)
   (B) Giao diện khung chat trên trang chủ
   Nguyên tắc: KHÔNG sinh câu trả lời mới, chỉ chọn câu phù hợp nhất trong data/qa.json.
   ========================================================= */

/* =========================================================
   (A) BỘ MÁY SO KHỚP
   ========================================================= */

// Ngưỡng điểm: thấp hơn ngưỡng này thì coi như "chưa có thông tin"
const NGUONG_DIEM = 0.35;

// Từ viết tắt / teencode thường gặp → dạng đầy đủ (đã bỏ dấu)
const VIET_TAT = {
  btct: "bao tang chung tich", btctct: "bao tang chung tich chien tranh",
  bt: "bao tang", ctct: "chung tich chien tranh",
  ko: "khong", k: "khong", kh: "khong", hok: "khong", hong: "khong",
  j: "gi", z: "gi", bn: "bao nhieu", bnhieu: "bao nhieu",
  dc: "duoc", dk: "duoc",
  h: "gio", tg: "thoi gian", ng: "nguoi",
  vn: "viet nam", hcm: "ho chi minh", tphcm: "thanh pho ho chi minh", sg: "sai gon",
  lsd: "lich su dang", ls: "lich su", dcs: "dang cong san", dcsvn: "dang cong san viet nam",
  nq: "nghi quyet", dh: "dai hoi", tw: "trung uong",
  dbp: "dien bien phu", hd: "hiep dinh", ctdb: "chien tranh dac biet", ctcb: "chien tranh cuc bo",
  online: "truc tuyen", onl: "truc tuyen",
  b52: "b 52", pari: "paris"
};

// Từ ít mang nghĩa, bỏ qua khi so khớp
const TU_DUNG = new Set([
  "la", "gi", "cua", "the", "nao", "co", "khong", "duoc", "va", "cho", "toi", "ban",
  "minh", "oi", "nhi", "vay", "nhung", "cac", "mot", "nhu", "thi", "ma", "voi", "hay",
  "a", "ah", "ha", "em", "chi", "xin", "hoi", "biet", "muon", "can",
  "nhe", "nha", "giup", "lam", "sao", "di", "se", "nay", "da", "ai"
  // Lưu ý: KHÔNG đưa "dang" (Đảng), "ve" (vé), "anh" (ảnh) vào đây vì sau khi bỏ dấu chúng trùng từ quan trọng
]);

/**
 * Chuẩn hóa tiếng Việt: chữ thường, bỏ dấu, đ → d, bỏ dấu câu, gộp khoảng trắng.
 * Ví dụ: "Bảo tàng ĐƯỢC thành lập?" → "bao tang duoc thanh lap"
 */
function chuanHoa(chuoi) {
  return String(chuoi || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")   // bỏ dấu thanh, dấu mũ...
    .replace(/đ/g, "d")
    .replace(/(\d)[.,](\d)/g, "$1$2")   // 20.000 → 20000, 1,4 → 14
    .replace(/[^a-z0-9\s]/g, " ")       // bỏ dấu câu, ký tự đặc biệt
    .replace(/\s+/g, " ")
    .trim();
}

// Tách chuỗi đã chuẩn hóa thành các từ (âm tiết) và mở rộng từ viết tắt
function tachTu(chuoi) {
  const tu = [];
  chuanHoa(chuoi).split(" ").forEach((t) => {
    if (!t) return;
    const day = VIET_TAT[t];
    if (day) tu.push(...day.split(" "));
    else tu.push(t);
  });
  return tu;
}

/**
 * Tạo tập "thuật ngữ" của một câu: từ đơn (bỏ từ dừng) + cặp từ liền nhau (bigram).
 * Tiếng Việt nhiều từ ghép 2 âm tiết ("thành lập", "đổi tên"), nên bigram giúp so khớp chính xác hơn.
 */
function layThuatNgu(chuoi) {
  const tu = tachTu(chuoi);
  const tap = new Set();
  tu.forEach((t, i) => {
    if (!TU_DUNG.has(t)) tap.add(t);
    if (i < tu.length - 1) tap.add(t + "_" + tu[i + 1]);
  });
  return tap;
}

// Khoảng cách Levenshtein ≤ 1 (cho phép sai 1 ký tự: thiếu, thừa hoặc gõ nhầm)
function saiMotKyTu(a, b) {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0, j = 0, khac = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++khac > 1) return false;
    if (la > lb) i++;
    else if (lb > la) j++;
    else { i++; j++; }
  }
  return khac + (la - i) + (lb - j) <= 1;
}

/**
 * Chuẩn bị chỉ mục tìm kiếm từ danh sách Q&A (chạy 1 lần khi tải trang).
 * Tính IDF: từ càng hiếm trong kho thì càng có giá trị phân biệt
 * (ví dụ "bảo tàng" xuất hiện ở hầu hết câu nên gần như không có trọng số).
 */
function taoChiMuc(dsQA) {
  const muc = dsQA.map((q) => {
    const bienThe = [q.cau_hoi, ...(q.cau_hoi_khac || [])].map(layThuatNgu);
    const tuKhoa = (q.tu_khoa || []).map((k) => tachTu(k).join(" ")).filter(Boolean);
    const tuVung = new Set();
    bienThe.forEach((tap) => tap.forEach((t) => tuVung.add(t)));
    tuKhoa.forEach((k) => layThuatNgu(k).forEach((t) => tuVung.add(t)));
    return { q, bienThe, tuKhoa, tuVung };
  });

  // Đếm số câu chứa mỗi thuật ngữ → IDF
  const dem = new Map();
  muc.forEach((m) => m.tuVung.forEach((t) => dem.set(t, (dem.get(t) || 0) + 1)));
  const N = muc.length;
  const idf = (t) => Math.log(1 + N / (dem.get(t) || 0.5));

  // Toàn bộ từ vựng (để sửa lỗi chính tả nhẹ). Lấy cả từ dừng trong câu mẫu để ghép cặp.
  const tuDonSet = new Set();
  const capTu = new Set();
  dsQA.forEach((q) => {
    [q.cau_hoi, ...(q.cau_hoi_khac || []), ...(q.tu_khoa || [])].forEach((c) => {
      const tu = tachTu(c);
      tu.forEach((t, i) => {
        tuDonSet.add(t);
        if (i < tu.length - 1) capTu.add(t + "_" + tu[i + 1]);
      });
    });
  });
  const tuDon = [...tuDonSet].filter((t) => t.length >= 2 && !/^\d+$/.test(t));

  return { muc, idf, tuDon, tuDonSet, capTu };
}

/**
 * Sửa lỗi gõ nhẹ (sai 1 ký tự) cho cả câu:
 *  1. Từ không có trong kho → thay bằng từ gần nhất có trong kho.
 *  2. Từ có trong kho nhưng không ghép được cụm nào với từ bên cạnh
 *     (ví dụ "thàn lập" → "than" có trong "Mậu Thân") → thử từ gần giống ghép được cụm ("thanh lap").
 */
function suaChinhTaCau(tu, chiMuc) {
  const kq = [...tu];
  const ghepDuoc = (i, t) =>
    (i > 0 && chiMuc.capTu.has(kq[i - 1] + "_" + t)) ||
    (i < kq.length - 1 && chiMuc.capTu.has(t + "_" + kq[i + 1]));

  kq.forEach((t, i) => {
    if (t.length < 2 || /^\d+$/.test(t)) return;
    const coTrongKho = chiMuc.tuDonSet.has(t);
    if (coTrongKho && (kq.length === 1 || ghepDuoc(i, t))) return;
    const ungVien = chiMuc.tuDon.filter((c) => c !== t && saiMotKyTu(t, c));
    // Ưu tiên ứng viên ghép được cụm với từ bên cạnh
    const tot = ungVien.find((c) => ghepDuoc(i, c));
    if (tot) kq[i] = tot;
    else if (!coTrongKho && t.length >= 3 && ungVien.length) kq[i] = ungVien[0];
  });
  return kq;
}

/**
 * Chấm điểm 1 câu Q&A với câu hỏi người dùng. Điểm trong khoảng [0, 1].
 *  - Điểm tương đồng (65%): độ trùng thuật ngữ có trọng số IDF giữa câu hỏi người dùng
 *    và câu hỏi mẫu gần nhất (F1 = cân bằng giữa "phủ câu hỏi người dùng" và "phủ câu mẫu").
 *  - Điểm từ khóa (35%): số từ khóa của câu Q&A xuất hiện trong câu hỏi.
 */
function chamDiem(m, thuatNguHoi, chuoiHoi, idf) {
  const tongHoi = [...thuatNguHoi].reduce((s, t) => s + idf(t), 0) || 1;

  let tuongDong = 0;
  m.bienThe.forEach((tap) => {
    let trung = 0, tongMau = 0;
    tap.forEach((t) => {
      tongMau += idf(t);
      if (thuatNguHoi.has(t)) trung += idf(t);
    });
    if (!trung) return;
    const P = trung / tongHoi;       // phần câu hỏi người dùng được giải thích
    const R = trung / (tongMau || 1); // phần câu mẫu được khớp
    tuongDong = Math.max(tuongDong, (2 * P * R) / (P + R));
  });

  let diemTuKhoa = 0;
  const chuoiDem = " " + chuoiHoi + " ";
  m.tuKhoa.forEach((k) => {
    if (chuoiDem.includes(" " + k + " ")) diemTuKhoa += k.split(" ").length;
  });
  diemTuKhoa = Math.min(1, diemTuKhoa / 3);

  // Độ phủ: phần câu hỏi (theo trọng số) có xuất hiện trong từ vựng của câu Q&A này.
  // Câu hỏi chứa nhiều từ lạ (vd "giá vàng hôm nay") sẽ bị giảm điểm từ khóa.
  let phu = 0, tongDon = 0;
  thuatNguHoi.forEach((t) => {
    if (t.includes("_")) return;
    tongDon += idf(t);
    if (m.tuVung.has(t)) phu += idf(t);
  });
  const doPhu = tongDon ? phu / tongDon : 0;

  return 0.65 * tuongDong + 0.35 * diemTuKhoa * doPhu;
}

/**
 * Tìm câu trả lời: trả về danh sách các câu xếp theo điểm giảm dần.
 * ketQua[0] là câu phù hợp nhất; nếu điểm < NGUONG_DIEM thì coi là không tìm thấy.
 */
function timCauTraLoi(cauHoi, chiMuc, soLuong = 4) {
  const tu = suaChinhTaCau(tachTu(cauHoi), chiMuc);
  const chuoiHoi = tu.join(" ");
  const thuatNgu = layThuatNgu(chuoiHoi);
  if (!thuatNgu.size) return [];
  return chiMuc.muc
    .map((m) => ({ qa: m.q, diem: chamDiem(m, thuatNgu, chuoiHoi, chiMuc.idf) }))
    .sort((a, b) => b.diem - a.diem)
    .slice(0, soLuong);
}

// Cho phép Node.js dùng lại bộ máy này để kiểm thử (tools/kiem-thu-hoi-dap.js)
if (typeof module !== "undefined" && module.exports) {
  module.exports = { chuanHoa, tachTu, taoChiMuc, timCauTraLoi, NGUONG_DIEM };
}

/* =========================================================
   (B) GIAO DIỆN KHUNG CHAT (chỉ chạy trên trình duyệt)
   ========================================================= */
if (typeof document !== "undefined") {
  const KHOA_LICH_SU = "btct-lich-su-hoi";
  const SO_LICH_SU_TOI_DA = 20;
  const THU_TU_CHU_DE = ["Lịch sử hình thành", "Trưng bày", "Chất độc da cam", "Nhà tù", "Tham quan", "Lịch sử Đảng"];

  const trangThai = { dsQA: [], bangQA: new Map(), chiMuc: null, bangAnh: new Map(), bangNguon: new Map() };

  const $ = (id) => document.getElementById(id);

  // Thêm 1 tin nhắn vào khung chat và cuộn xuống cuối
  function themTinNhan(html, laNguoiDung) {
    const log = $("chat-log");
    const div = document.createElement("div");
    div.className = "msg " + (laNguoiDung ? "msg-user" : "msg-bot");
    div.innerHTML = `<div class="msg-bubble">${html}</div>`;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  // Nút câu hỏi bấm được (dùng cho câu liên quan, gợi ý)
  function nutCauHoi(qa, lop = "chip") {
    return `<button type="button" class="${lop}" data-hoi-id="${qa.id}">${escapeHTML(qa.cau_hoi)}</button>`;
  }

  // Hiển thị một câu trả lời đầy đủ: chủ đề, nội dung, ảnh, nguồn, câu liên quan
  function hienCauTraLoi(qa) {
    const lienQuan = (qa.lien_quan || [])
      .map((id) => trangThai.bangQA.get(id)).filter(Boolean).slice(0, 3);
    const anh = trangThai.bangAnh.get(qa.anh);
    const html = `
      <span class="tag">${escapeHTML(qa.chu_de)}</span>
      <p class="msg-q">${escapeHTML(qa.cau_hoi)}</p>
      <p class="msg-text">${escapeHTML(qa.tra_loi)}</p>
      ${anh ? taoHTMLAnh(anh) : ""}
      <div class="msg-meta"><strong>Nguồn:</strong>${taoDanhSachNguon(qa.nguon, trangThai.bangNguon)}</div>
      ${qa.ghi_chu ? `<p class="msg-note">${escapeHTML(qa.ghi_chu)}</p>` : ""}
      ${lienQuan.length ? `<div class="msg-meta"><strong>Câu hỏi liên quan:</strong></div>
        <div class="msg-related">${lienQuan.map((q) => nutCauHoi(q)).join("")}</div>` : ""}`;
    themTinNhan(html, false);
  }

  // Trường hợp không tìm được câu phù hợp
  function hienKhongTimThay(cauHoi, ketQua) {
    const ganNhat = ketQua.filter((k) => k.diem > 0.05).slice(0, 3);
    const html = `
      <p class="msg-text">Xin lỗi, hiện chưa có thông tin cho câu hỏi này trong kho dữ liệu của nhóm.
Website chỉ trả lời dựa trên các nguồn đã được kiểm chứng.</p>
      ${ganNhat.length ? `<div class="msg-meta"><strong>Có thể bạn muốn hỏi:</strong></div>
        <div class="msg-related">${ganNhat.map((k) => nutCauHoi(k.qa)).join("")}</div>` : ""}
      <div class="msg-meta">Bạn có thể <a href="gop-y.html?q=${encodeURIComponent(cauHoi)}">gửi câu hỏi này cho nhóm</a> để được bổ sung.</div>`;
    themTinNhan(html, false);
  }

  // Xử lý khi người dùng gửi câu hỏi (gõ hoặc bấm gợi ý)
  function xuLyCauHoi(cauHoi, qaChon) {
    cauHoi = (cauHoi || "").trim();
    if (!cauHoi) return;
    themTinNhan(`<p class="msg-text">${escapeHTML(cauHoi)}</p>`, true);
    luuLichSu(cauHoi);

    if (qaChon) {
      hienCauTraLoi(qaChon);
      return;
    }
    const ketQua = timCauTraLoi(cauHoi, trangThai.chiMuc);
    if (ketQua.length && ketQua[0].diem >= NGUONG_DIEM) hienCauTraLoi(ketQua[0].qa);
    else hienKhongTimThay(cauHoi, ketQua);
  }

  /* ----- Lịch sử câu đã hỏi (localStorage) ----- */
  function docLichSu() {
    const ds = LuuTru.doc(KHOA_LICH_SU, []);
    return Array.isArray(ds) ? ds : [];
  }
  function luuLichSu(cauHoi) {
    const ds = docLichSu().filter((c) => c !== cauHoi);
    ds.unshift(cauHoi);
    LuuTru.ghi(KHOA_LICH_SU, ds.slice(0, SO_LICH_SU_TOI_DA));
    veLichSu();
  }
  function veLichSu() {
    const ds = docLichSu();
    $("history-list").innerHTML = ds.length
      ? ds.map((c) => `<li><button type="button" class="link-btn" data-hoi="${escapeHTML(c)}">${escapeHTML(c)}</button></li>`).join("")
      : `<li class="muted">Chưa có câu hỏi nào.</li>`;
    $("clear-history").disabled = !ds.length;
  }

  /* ----- Gợi ý theo chủ đề ----- */
  function veChuDe() {
    const chuDe = THU_TU_CHU_DE.filter((c) => trangThai.dsQA.some((q) => q.chu_de === c));
    const nut = chuDe.map((c) => `<button type="button" class="chip" aria-pressed="false" data-chu-de="${escapeHTML(c)}">${escapeHTML(c)}</button>`).join("");
    $("topic-chips").innerHTML = nut;
    $("hero-topics").innerHTML = chuDe.map((c) => `<button type="button" class="chip" data-chu-de-hero="${escapeHTML(c)}">${escapeHTML(c)}</button>`).join("");
  }
  function chonChuDe(chuDe) {
    document.querySelectorAll("#topic-chips .chip").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.chuDe === chuDe)));
    const ds = trangThai.dsQA.filter((q) => q.chu_de === chuDe);
    $("topic-questions").innerHTML = ds.map((q) => nutCauHoi(q, "link-btn")).join("");
  }

  /* ----- Khởi tạo ----- */
  async function khoiTao() {
    const log = $("chat-log");
    try {
      const [dsQA, bangAnh, bangNguon] = await Promise.all([
        taiJSON("data/qa.json"), taiDanhMucAnh(), taiDanhMucNguon()
      ]);
      trangThai.dsQA = dsQA;
      trangThai.bangQA = new Map(dsQA.map((q) => [q.id, q]));
      trangThai.chiMuc = taoChiMuc(dsQA);
      trangThai.bangAnh = bangAnh;
      trangThai.bangNguon = bangNguon;
    } catch (loi) {
      hienLoiTaiDuLieu(log, loi);
      return;
    }

    // Bật ô nhập
    document.querySelectorAll("#ask-form input, #ask-form button, #chat-form input, #chat-form button")
      .forEach((el) => { el.disabled = false; });

    themTinNhan(`<p class="msg-text">Xin chào! Hãy đặt câu hỏi về Bảo tàng Chứng tích chiến tranh: lịch sử hình thành, các chuyên đề trưng bày, thông tin tham quan hoặc bối cảnh cuộc kháng chiến chống Mỹ, cứu nước.
Kho dữ liệu hiện có ${trangThai.dsQA.length} câu hỏi – trả lời, mỗi câu đều ghi nguồn.</p>`, false);

    veChuDe();
    chonChuDe(THU_TU_CHU_DE[0]);
    veLichSu();

    // Gửi câu hỏi từ banner → đưa xuống khung chat
    $("ask-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const o = $("ask-input");
      xuLyCauHoi(o.value);
      o.value = "";
      $("chat").scrollIntoView({ behavior: "smooth", block: "start" });
      $("chat-input").focus({ preventScroll: true });
    });
    // Gửi câu hỏi từ ô dưới khung chat
    $("chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const o = $("chat-input");
      xuLyCauHoi(o.value);
      o.value = "";
    });

    // Một bộ lắng nghe chung cho mọi nút bấm (ủy quyền sự kiện)
    document.addEventListener("click", (e) => {
      const nut = e.target.closest("button");
      if (!nut) return;
      if (nut.dataset.hoiId) {
        const qa = trangThai.bangQA.get(nut.dataset.hoiId);
        if (qa) xuLyCauHoi(qa.cau_hoi, qa);
      } else if (nut.dataset.hoi) {
        xuLyCauHoi(nut.dataset.hoi);
      } else if (nut.dataset.chuDe) {
        chonChuDe(nut.dataset.chuDe);
      } else if (nut.dataset.chuDeHero) {
        chonChuDe(nut.dataset.chuDeHero);
        $("topic-chips").scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    $("clear-history").addEventListener("click", () => {
      LuuTru.xoa(KHOA_LICH_SU);
      veLichSu();
    });
    $("clear-chat").addEventListener("click", () => {
      $("chat-log").innerHTML = "";
      themTinNhan(`<p class="msg-text">Đã xóa cuộc trò chuyện. Mời bạn đặt câu hỏi mới.</p>`, false);
    });

    // Hỗ trợ liên kết dạng index.html?q=... (hỏi ngay khi mở trang)
    const q = new URLSearchParams(location.search).get("q");
    if (q) xuLyCauHoi(q);
  }

  document.addEventListener("DOMContentLoaded", khoiTao);
}
