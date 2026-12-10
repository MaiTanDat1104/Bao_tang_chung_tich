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
  { href: "nhom.html", ten: "Nhóm" }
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
   Ảnh đặt trong assets/img/ theo tên ở data/anh.json.
   Ảnh lấy từ mạng (liệt kê trong data/nguon-anh.json) không hiện chú thích;
   tác giả và giấy phép của chúng chỉ ghi ở trang Nguồn.
   Nếu file ảnh chưa có, ảnh tự được thay bằng khung trống có chú thích. */

// Danh sách file ảnh lấy từ mạng → các ảnh này không hiện chú thích
const ANH_MANG = new Set();
let _boNhoAnhMang = null;
function taiDanhSachAnhMang() {
  if (!_boNhoAnhMang) {
    _boNhoAnhMang = taiJSON("data/nguon-anh.json")
      .then((ds) => { ds.forEach((a) => ANH_MANG.add(a.file)); return ANH_MANG; })
      .catch((loi) => { console.warn(loi); return ANH_MANG; });
  }
  return _boNhoAnhMang;
}

// Chú thích hiển thị dưới ảnh (rỗng nếu là ảnh lấy từ mạng)
function taoHTMLChuThich(file, chuThich) {
  return chuThich && !ANH_MANG.has(file) ? `<figcaption>${escapeHTML(chuThich)}</figcaption>` : "";
}

// Tạo HTML cho một ảnh từ một mục trong anh.json
function taoHTMLAnh(anh, chuThich) {
  if (!anh) return "";
  const moTa = chuThich || anh.chu_thich || anh.tieu_de;
  return `
    <figure class="figure">
      <img class="anh-nhom" src="${escapeHTML(anh.file)}" alt="${escapeHTML(moTa)}" loading="lazy"
           data-ten="${escapeHTML(anh.tieu_de)}" data-file="${escapeHTML(anh.file)}">
      ${taoHTMLChuThich(anh.file, moTa)}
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

/* ---------- Xem ảnh phóng to (lightbox) ----------
   Mọi ảnh nằm trong khối có class "gallery" đều bấm được để phóng to.
   Dùng phím ← → để chuyển ảnh, Esc để đóng. */
const Lightbox = (() => {
  let hop = null, dsAnh = [], viTri = 0, nutMoTruoc = null;

  function taoHop() {
    hop = document.createElement("div");
    hop.className = "lightbox";
    hop.hidden = true;
    hop.setAttribute("role", "dialog");
    hop.setAttribute("aria-modal", "true");
    hop.setAttribute("aria-label", "Xem ảnh phóng to");
    hop.innerHTML = `
      <figure><img alt=""><figcaption></figcaption></figure>
      <button type="button" class="lb-btn lb-close" aria-label="Đóng">✕</button>
      <button type="button" class="lb-btn lb-prev" aria-label="Ảnh trước">‹</button>
      <button type="button" class="lb-btn lb-next" aria-label="Ảnh sau">›</button>`;
    document.body.appendChild(hop);
    hop.querySelector(".lb-close").addEventListener("click", dong);
    hop.querySelector(".lb-prev").addEventListener("click", () => chuyen(-1));
    hop.querySelector(".lb-next").addEventListener("click", () => chuyen(1));
    hop.addEventListener("click", (e) => { if (e.target === hop) dong(); });
    document.addEventListener("keydown", (e) => {
      if (hop.hidden) return;
      if (e.key === "Escape") dong();
      else if (e.key === "ArrowLeft") chuyen(-1);
      else if (e.key === "ArrowRight") chuyen(1);
    });
  }

  function hien() {
    const img = dsAnh[viTri];
    const anhLon = hop.querySelector("img");
    anhLon.src = img.currentSrc || img.src;
    anhLon.alt = img.alt;
    const chuThich = img.closest("figure")?.querySelector("figcaption");
    hop.querySelector("figcaption").textContent =
      `${chuThich ? chuThich.textContent : img.alt} (${viTri + 1}/${dsAnh.length})`;
    const nhieu = dsAnh.length > 1;
    hop.querySelector(".lb-prev").hidden = !nhieu;
    hop.querySelector(".lb-next").hidden = !nhieu;
  }

  function mo(img) {
    if (!hop) taoHop();
    const khoi = img.closest(".gallery");
    dsAnh = [...khoi.querySelectorAll("img")];
    viTri = Math.max(0, dsAnh.indexOf(img));
    nutMoTruoc = document.activeElement;
    hien();
    hop.hidden = false;
    document.body.style.overflow = "hidden";
    hop.querySelector(".lb-close").focus();
  }

  function dong() {
    hop.hidden = true;
    document.body.style.overflow = "";
    if (nutMoTruoc) nutMoTruoc.focus();
  }

  function chuyen(buoc) {
    viTri = (viTri + buoc + dsAnh.length) % dsAnh.length;
    hien();
  }

  // Bấm (hoặc Enter) vào ảnh trong .gallery để mở
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".gallery img");
    if (img) mo(img);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const img = e.target.closest && e.target.closest(".gallery img");
    if (img) mo(img);
  });

  return { mo };
})();

// Tạo HTML lưới ảnh có thể phóng to: ds = [{ file, chu_thich }]
function taoHTMLLuoiAnh(ds) {
  return `<div class="gallery">${ds.map((a) => `
    <figure class="figure">
      <img class="anh-nhom" src="${escapeHTML(a.file)}" alt="${escapeHTML(a.chu_thich)}" loading="lazy" tabindex="0"
           data-ten="${escapeHTML(a.chu_thich)}" data-file="${escapeHTML(a.file)}">
      ${taoHTMLChuThich(a.file, a.chu_thich)}
    </figure>`).join("")}</div>`;
}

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
  if (trangHienTai === "chuyen-de.html") trangHienTai = "gioi-thieu.html"; // trang con của Giới thiệu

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
      Nội dung chỉ phục vụ học tập. Thông tin và ảnh được tổng hợp từ các tài liệu liệt kê tại trang
      <a href="nguon.html">Nguồn</a>.
    </div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  taoHeader();
  taoFooter();
});
