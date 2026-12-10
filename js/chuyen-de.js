/* =========================================================
   chuyen-de.js – Trang giới thiệu một chuyên đề / khu trưng bày
   - Đọc mã chuyên đề từ địa chỉ: chuyen-de.html?id=...
   - Nội dung lấy từ data/chuyen-de.json
   - Ảnh nhóm chụp lấy từ data/album.json (lọc theo trường "chuyen_de")
   - Câu hỏi liên quan lấy từ data/qa.json, bấm vào sẽ mở trang Hỏi đáp
   ========================================================= */

function veChuyenDe(ds, cd, album, bangQA) {
  const viTri = ds.indexOf(cd);
  const truoc = ds[viTri - 1];
  const sau = ds[viTri + 1];

  // Ảnh: ảnh nhóm chụp của chuyên đề + ảnh bổ sung (không trùng ảnh bìa)
  const anh = [
    ...album.filter((a) => a.chuyen_de === cd.id),
    ...(cd.anh_them || []).filter((a) => a.file !== cd.anh_bia)
  ];
  const cauHoi = (cd.cau_hoi || []).map((id) => bangQA.get(id)).filter(Boolean);

  document.title = `${cd.ten} · Bảo tàng Chứng tích chiến tranh`;
  document.getElementById("chuyen-de").innerHTML = `
    <nav class="breadcrumb" aria-label="Vị trí trang">
      <a href="gioi-thieu.html">Giới thiệu</a> › <a href="gioi-thieu.html#cd">Các chuyên đề</a> › ${escapeHTML(cd.ten)}
    </nav>
    <div class="page-header">
      <span class="tag">${escapeHTML(cd.vi_tri)}</span>
      <h1 style="margin-top:.4rem">${escapeHTML(cd.ten)}</h1>
      ${cd.ten_en ? `<p class="topic-en">${escapeHTML(cd.ten_en)}</p>` : ""}
    </div>

    ${cd.luu_y ? `<div class="notice" role="note"><strong>⚠ Lưu ý:</strong> ${escapeHTML(cd.luu_y)}</div>` : ""}

    <section class="section" style="padding-top:.5rem">
      <div class="two-col">
        <div class="topic-body">
          ${cd.noi_dung.map((p) => `<p>${escapeHTML(p)}</p>`).join("")}
        </div>
        <div class="gallery gallery-single">
          <figure class="figure topic-hero">
            <img class="anh-nhom" src="${escapeHTML(cd.anh_bia)}" alt="${escapeHTML(cd.ten)}" tabindex="0"
                 data-ten="${escapeHTML(cd.ten)}" data-file="${escapeHTML(cd.anh_bia)}">
            <figcaption>${escapeHTML(cd.ten)}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    ${anh.length ? `
    <section class="section" style="padding-top:0" aria-labelledby="anh-cd">
      <h2 id="anh-cd">Hình ảnh tại khu trưng bày</h2>
      <p class="muted">Bấm vào ảnh để phóng to.</p>
      ${taoHTMLLuoiAnh(anh)}
    </section>` : ""}

    ${cauHoi.length ? `
    <section class="section" style="padding-top:0" aria-labelledby="hoi-cd">
      <h2 id="hoi-cd">Câu hỏi liên quan</h2>
      <ul class="q-list">
        ${cauHoi.map((q) => `<li><a href="index.html?q=${encodeURIComponent(q.cau_hoi)}">${escapeHTML(q.cau_hoi)}</a></li>`).join("")}
      </ul>
    </section>` : ""}

    <nav class="topic-nav" aria-label="Chuyên đề khác">
      ${truoc ? `<a class="btn btn-outline" href="chuyen-de.html?id=${encodeURIComponent(truoc.id)}">← ${escapeHTML(truoc.ten)}</a>` : "<span></span>"}
      <a class="btn" href="gioi-thieu.html#cd">Tất cả chuyên đề</a>
      ${sau ? `<a class="btn btn-outline" href="chuyen-de.html?id=${encodeURIComponent(sau.id)}">${escapeHTML(sau.ten)} →</a>` : "<span></span>"}
    </nav>`;
}

document.addEventListener("DOMContentLoaded", async () => {
  const khung = document.getElementById("chuyen-de");
  try {
    const [ds, album, dsQA] = await Promise.all([
      taiJSON("data/chuyen-de.json"), taiJSON("data/album.json"), taiJSON("data/qa.json")
    ]);
    const id = new URLSearchParams(location.search).get("id");
    const cd = ds.find((c) => c.id === id);
    if (!cd) {
      khung.innerHTML = `
        <div class="page-header"><h1>Không tìm thấy chuyên đề</h1></div>
        <p>Chuyên đề bạn tìm không có trong danh sách. <a href="gioi-thieu.html#cd">Xem tất cả chuyên đề</a>.</p>`;
      return;
    }
    veChuyenDe(ds, cd, album, new Map(dsQA.map((q) => [q.id, q])));
  } catch (loi) {
    hienLoiTaiDuLieu(khung, loi);
  }
});
