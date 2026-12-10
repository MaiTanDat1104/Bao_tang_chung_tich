/* =========================================================
   timeline.js – Hiển thị dòng thời gian từ data/timeline.json
   - 2 loại mốc: "dang" (Lịch sử Đảng & kháng chiến) và "bao-tang" (Lịch sử bảo tàng)
   - Bộ lọc: Tất cả / Lịch sử Đảng / Bảo tàng
   - Bấm vào mốc để mở rộng mô tả chi tiết kèm ảnh minh họa
   - Nguồn của từng mốc chỉ hiển thị ở trang Nguồn
   ========================================================= */

const TEN_LOAI = { "dang": "Lịch sử Đảng & kháng chiến", "bao-tang": "Lịch sử bảo tàng" };

// Lấy năm bắt đầu để sắp xếp (vd "1961–1965" → 1961), cùng năm thì mốc Đảng trước
function khoaSapXep(moc) {
  const nam = parseInt(moc.nam, 10) || 0;
  const ngay = String(moc.ngay).match(/(\d{1,2})\/(\d{1,2})\/\d{4}/);
  const thang = ngay ? parseInt(ngay[2], 10) : (String(moc.ngay).match(/^(\d{1,2})\/\d{4}/) || [0, 0])[1] * 1;
  return nam * 10000 + (thang || 0) * 100 + (ngay ? parseInt(ngay[1], 10) : 0);
}

// Vẽ toàn bộ danh sách mốc
function veDongThoiGian(dsMoc) {
  const ul = document.getElementById("timeline");
  ul.innerHTML = dsMoc.map((moc, i) => `
    <li class="tl-item ${moc.loai}" data-loai="${moc.loai}">
      <button type="button" class="tl-btn" aria-expanded="false" aria-controls="tl-chi-tiet-${i}">
        <span class="tl-date">${escapeHTML(moc.ngay || moc.nam)}</span>
        <span class="tl-title">${escapeHTML(moc.tieu_de)}</span>
        <span class="tl-icon" aria-hidden="true">▾</span>
      </button>
      <div class="tl-detail" id="tl-chi-tiet-${i}" hidden>
        ${moc.hinh ? `
        <figure class="figure tl-figure">
          <img class="anh-nhom" src="${escapeHTML(moc.hinh)}" alt="${escapeHTML(moc.hinh_chu_thich || moc.tieu_de)}"
               loading="lazy" data-ten="${escapeHTML(moc.tieu_de)}" data-file="${escapeHTML(moc.hinh)}">
          ${moc.hinh_chu_thich ? `<figcaption>${escapeHTML(moc.hinh_chu_thich)}</figcaption>` : ""}
        </figure>` : ""}
        <span class="tag">${TEN_LOAI[moc.loai] || ""}</span>
        <p style="margin-top:.5rem">${escapeHTML(moc.mo_ta)}</p>
      </div>
    </li>`).join("");

  // Mở / đóng chi tiết từng mốc
  ul.addEventListener("click", (e) => {
    const nut = e.target.closest(".tl-btn");
    if (!nut) return;
    const moRa = nut.getAttribute("aria-expanded") !== "true";
    nut.setAttribute("aria-expanded", String(moRa));
    document.getElementById(nut.getAttribute("aria-controls")).hidden = !moRa;
  });
}

// Bộ lọc theo loại mốc
function ganBoLoc() {
  const nutLoc = document.querySelectorAll("[data-loc]");
  nutLoc.forEach((nut) => nut.addEventListener("click", () => {
    const loai = nut.dataset.loc;
    nutLoc.forEach((n) => n.setAttribute("aria-pressed", String(n === nut)));
    document.querySelectorAll(".tl-item").forEach((li) => {
      li.hidden = loai !== "tat-ca" && li.dataset.loai !== loai;
    });
    const soMoc = document.querySelectorAll(".tl-item:not([hidden])").length;
    document.getElementById("tl-count").textContent = `Đang hiển thị ${soMoc} mốc`;
  }));
}

document.addEventListener("DOMContentLoaded", async () => {
  const ul = document.getElementById("timeline");
  try {
    const dsMoc = await taiJSON("data/timeline.json");
    dsMoc.sort((a, b) => khoaSapXep(a) - khoaSapXep(b));
    veDongThoiGian(dsMoc);
    ganBoLoc();
    document.getElementById("tl-count").textContent = `Đang hiển thị ${dsMoc.length} mốc`;
  } catch (loi) {
    hienLoiTaiDuLieu(ul, loi);
  }
});
