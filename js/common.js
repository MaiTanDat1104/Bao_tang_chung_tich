/* =========================================================
   common.js – Phần dùng chung cho mọi trang
   - Áp dụng chế độ sáng/tối (nhớ bằng localStorage)
   - Sinh header (menu điều hướng, nút sáng/tối, nút hamburger)
   - Sinh footer (nhóm, lớp, trường, môn học)
   - Một vài hàm tiện ích dùng lại ở các file JS khác
   ========================================================= */

/* ---------- Thông tin nhóm (sửa ở đây là đổi trên mọi trang) ---------- */
const THONG_TIN_NHOM = {
  thanhVien: [
    { ten: "Mai Tấn Đạt", mssv: "23127339" },
    { ten: "Lê Nhựt Huy", mssv: "23127377" }
  ],
  lop: "23C01",
  truong: "Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM",
  monHoc: "Lịch sử Đảng Cộng sản Việt Nam",
  giangVien: "Trần Thị Châu"
};

/* ---------- Danh sách trang trong menu ---------- */
const MENU = [
  { href: "index.html", ten: "Hỏi đáp" },
  { href: "gioi-thieu.html", ten: "Giới thiệu" },
  { href: "dong-thoi-gian.html", ten: "Dòng thời gian" },
  { href: "trac-nghiem.html", ten: "Trắc nghiệm" },
  { href: "tham-quan.html", ten: "Tham quan" },
  { href: "nguon.html", ten: "Nguồn" },
  { href: "nhom.html", ten: "Nhóm" },
  { href: "gop-y.html", ten: "Góp ý" }
];

/* ---------- Lưu trữ an toàn ----------
   localStorage có thể bị chặn (chế độ ẩn danh, trình duyệt cũ...),
   nên mọi thao tác đều bọc try/catch để web không bị lỗi. */
const LuuTru = {
  doc(khoa, macDinh = null) {
    try {
      const giaTri = localStorage.getItem(khoa);
      return giaTri === null ? macDinh : JSON.parse(giaTri);
    } catch (e) {
      return macDinh;
    }
  },
  ghi(khoa, giaTri) {
    try {
      localStorage.setItem(khoa, JSON.stringify(giaTri));
    } catch (e) { /* bỏ qua nếu không lưu được */ }
  },
  xoa(khoa) {
    try {
      localStorage.removeItem(khoa);
    } catch (e) { /* bỏ qua */ }
  }
};

/* ---------- Chế độ sáng/tối ----------
   Chạy NGAY khi file được nạp (file đặt trong <head>) để tránh nháy màu.
   Ưu tiên: lựa chọn đã lưu → cài đặt của hệ điều hành (prefers-color-scheme). */
const KHOA_GIAO_DIEN = "btct-giao-dien";

function layGiaoDienBanDau() {
  const daLuu = LuuTru.doc(KHOA_GIAO_DIEN);
  if (daLuu === "light" || daLuu === "dark") return daLuu;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function apDungGiaoDien(giaoDien) {
  document.documentElement.setAttribute("data-theme", giaoDien);
  const nut = document.getElementById("theme-toggle");
  if (nut) {
    const laToi = giaoDien === "dark";
    nut.textContent = laToi ? "☀" : "☾";
    nut.setAttribute("aria-label", laToi ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối");
    nut.title = nut.getAttribute("aria-label");
  }
}

function doiGiaoDien() {
  const hienTai = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const moi = hienTai === "dark" ? "light" : "dark";
  LuuTru.ghi(KHOA_GIAO_DIEN, moi);
  apDungGiaoDien(moi);
}

apDungGiaoDien(layGiaoDienBanDau());

/* ---------- Tiện ích ---------- */

// Thoát ký tự HTML để chèn chuỗi vào innerHTML an toàn
function escapeHTML(chuoi) {
  return String(chuoi ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

// Đọc file JSON trong thư mục data/ (cần chạy qua Live Server / GitHub Pages)
async function taiJSON(duongDan) {
  const phanHoi = await fetch(duongDan, { cache: "no-cache" });
  if (!phanHoi.ok) throw new Error(`Không tải được ${duongDan} (HTTP ${phanHoi.status})`);
  return phanHoi.json();
}

// Thông báo lỗi thân thiện khi không tải được dữ liệu (ví dụ mở bằng file://)
function hienLoiTaiDuLieu(phanTu, loi) {
  console.error(loi);
  const laFile = location.protocol === "file:";
  phanTu.innerHTML = `
    <div class="notice" role="alert">
      <strong>Không tải được dữ liệu.</strong>
      ${laFile
        ? "Bạn đang mở trang trực tiếp từ ổ đĩa (file://). Hãy mở bằng extension <em>Live Server</em> trong VSCode."
        : "Vui lòng tải lại trang hoặc thử lại sau."}
    </div>`;
}

/* ---------- Ảnh minh họa ----------
   Ảnh do nhóm tự chụp, đặt trong assets/img/ theo tên ở data/anh.json.
   Nếu file ảnh chưa có, ảnh tự được thay bằng khung trống có chú thích. */

// Dòng ghi nguồn ảnh: ảnh nhóm chụp, hoặc ảnh lấy từ mạng (ghi tác giả, giấy phép, link)
function taoHTMLNguonAnh(anh) {
  const n = anh && anh.nguon_anh;
  if (!n) return "Ảnh nhóm chụp tại bảo tàng";
  return `Ảnh: <a href="${escapeHTML(n.url)}" target="_blank" rel="noopener">${escapeHTML(n.tac_gia)}</a>` +
    ` / ${escapeHTML(n.noi_dang || "")}, ${escapeHTML(n.giay_phep || "")}`;
}

// Tạo HTML cho một ảnh từ một mục trong anh.json
function taoHTMLAnh(anh, chuThich) {
  if (!anh) return "";
  const moTa = chuThich || anh.chu_thich || anh.tieu_de;
  return `
    <figure class="figure">
      <img class="anh-nhom" src="${escapeHTML(anh.file)}" alt="${escapeHTML(moTa)}" loading="lazy"
           data-ten="${escapeHTML(anh.tieu_de)}" data-file="${escapeHTML(anh.file)}">
      <figcaption>${escapeHTML(moTa)} · ${taoHTMLNguonAnh(anh)}</figcaption>
    </figure>`;
}

// Khi ảnh lỗi (chưa có file) → thay bằng khung trống.
// Lắng nghe ở pha "capture" trên document nên bắt được cả ảnh viết sẵn trong HTML.
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains("anh-nhom")) return;
  const khung = document.createElement("div");
  khung.className = "img-placeholder";
  khung.setAttribute("role", "img");
  khung.setAttribute("aria-label", `Chưa có ảnh: ${img.dataset.ten || ""}`);
  khung.innerHTML = `<div><strong>${escapeHTML(img.dataset.ten || "Ảnh minh họa")}</strong>
    Chưa có ảnh – nhóm bổ sung<br><code>${escapeHTML(img.dataset.file || "")}</code></div>`;
  img.replaceWith(khung);
}, true);

// Đọc danh mục ảnh 1 lần, trả về Map id → ảnh
let _boNhoAnh = null;
function taiDanhMucAnh() {
  if (!_boNhoAnh) {
    _boNhoAnh = taiJSON("data/anh.json")
      .then((ds) => new Map(ds.map((a) => [a.id, a])))
      .catch((loi) => { console.warn(loi); return new Map(); });
  }
  return _boNhoAnh;
}

/* ---------- Nguồn tham khảo ---------- */
let _boNhoNguon = null;
function taiDanhMucNguon() {
  if (!_boNhoNguon) {
    _boNhoNguon = taiJSON("data/sources.json")
      .then((ds) => new Map(ds.map((n) => [n.id, n])))
      .catch((loi) => { console.warn(loi); return new Map(); });
  }
  return _boNhoNguon;
}

// Tạo HTML liên kết cho một nguồn (có url thì là link, không thì chữ thường)
function taoHTMLNguon(nguon) {
  if (!nguon) return "";
  const ten = `${escapeHTML(nguon.ten)} – ${escapeHTML(nguon.noi_dang || nguon.tac_gia || "")}${nguon.ngay ? `, ${escapeHTML(nguon.ngay)}` : nguon.nam ? `, ${escapeHTML(nguon.nam)}` : ""}`;
  return nguon.url
    ? `<a href="${escapeHTML(nguon.url)}" target="_blank" rel="noopener">${ten}</a>`
    : ten;
}

// Danh sách nguồn dạng <ul> từ mảng mã nguồn
function taoDanhSachNguon(maNguon, bangNguon) {
  const muc = (maNguon || []).map((id) => bangNguon.get(id)).filter(Boolean);
  if (!muc.length) return "";
  return `<ul>${muc.map((n) => `<li>${taoHTMLNguon(n)}</li>`).join("")}</ul>`;
}

/* ---------- Sinh header ---------- */
function taoHeader() {
  const viTri = document.getElementById("site-header");
  if (!viTri) return;

  // Xác định trang hiện tại để đánh dấu mục menu đang mở
  let trangHienTai = location.pathname.split("/").pop() || "index.html";
  if (!trangHienTai.includes(".")) trangHienTai = "index.html";

  const mucMenu = MENU.map((m) => {
    const dangMo = m.href === trangHienTai ? ' aria-current="page"' : "";
    return `<li><a href="${m.href}"${dangMo}>${m.ten}</a></li>`;
  }).join("");

  viTri.className = "site-header";
  viTri.innerHTML = `
    <div class="container">
      <a class="brand" href="index.html">
        <span class="brand-mark" aria-hidden="true">✦</span>
        <span>Bảo tàng Chứng tích chiến tranh
          <small>Web hỏi đáp · Lịch sử Đảng CSVN</small>
        </span>
      </a>
      <nav class="main-nav" id="main-nav" aria-label="Điều hướng chính">
        <ul>${mucMenu}</ul>
      </nav>
      <div class="header-actions">
        <button type="button" class="icon-btn" id="theme-toggle"></button>
        <button type="button" class="icon-btn menu-toggle" id="menu-toggle"
                aria-controls="main-nav" aria-expanded="false" aria-label="Mở menu">☰</button>
      </div>
    </div>`;

  // Nút sáng/tối
  document.getElementById("theme-toggle").addEventListener("click", doiGiaoDien);
  apDungGiaoDien(document.documentElement.getAttribute("data-theme"));

  // Nút hamburger (màn hình < 768px)
  const nutMenu = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  const dongMenu = () => {
    nav.classList.remove("is-open");
    nutMenu.setAttribute("aria-expanded", "false");
    nutMenu.setAttribute("aria-label", "Mở menu");
    nutMenu.textContent = "☰";
  };
  nutMenu.addEventListener("click", () => {
    const moRa = nav.classList.toggle("is-open");
    nutMenu.setAttribute("aria-expanded", String(moRa));
    nutMenu.setAttribute("aria-label", moRa ? "Đóng menu" : "Mở menu");
    nutMenu.textContent = moRa ? "✕" : "☰";
  });
  // Nhấn Esc để đóng menu
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      dongMenu();
      nutMenu.focus();
    }
  });
}

/* ---------- Sinh footer ---------- */
function taoFooter() {
  const viTri = document.getElementById("site-footer");
  if (!viTri) return;
  const n = THONG_TIN_NHOM;
  const dsThanhVien = n.thanhVien.map((tv) => `<p>${tv.ten} – ${tv.mssv}</p>`).join("");

  viTri.className = "site-footer";
  viTri.innerHTML = `
    <div class="container">
      <div>
        <h2>Về sản phẩm</h2>
        <p>Web hỏi đáp về Bảo tàng Chứng tích chiến tranh TP.HCM.</p>
        <p>Sản phẩm môn <strong>${n.monHoc}</strong>.</p>
      </div>
      <div>
        <h2>Nhóm thực hiện</h2>
        ${dsThanhVien}
      </div>
      <div>
        <h2>Lớp &amp; trường</h2>
        <p>Lớp ${n.lop}</p>
        <p>${n.truong}</p>
        <p>Giảng viên: ${n.giangVien}</p>
      </div>
    </div>
    <div class="footer-bottom">
      Nội dung chỉ phục vụ học tập. Thông tin được tổng hợp từ các nguồn có ghi rõ tại trang
      <a href="nguon.html">Nguồn tham khảo</a>.
    </div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  taoHeader();
  taoFooter();
});
