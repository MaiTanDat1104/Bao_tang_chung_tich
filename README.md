# Web Hỏi đáp: Bảo tàng Chứng tích chiến tranh TP.HCM

> Sản phẩm môn **Lịch sử Đảng Cộng sản Việt Nam**
> Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM · Lớp **23C01**

File này là **bản đặc tả (spec)** để đưa cho Claude Code trong VSCode xây dựng toàn bộ website.
Cách dùng: mở thư mục dự án trong VSCode, đặt file này ở thư mục gốc, rồi nhắn Claude Code:

```
Đọc README.md và xây dựng website theo đúng đặc tả. Làm lần lượt theo mục "Kế hoạch thực hiện",
xong mỗi bước thì dừng lại báo cho tôi trước khi làm bước tiếp theo.
```

---

## 1. Thông tin nhóm

| Họ và tên     | MSSV     |
|---------------|----------|
| Mai Tấn Đạt   | 23127339 |
| Lê Nhựt Huy   | 23127377 |

- **Trường:** Trường Đại học Khoa học Tự nhiên, Đại học Quốc gia TP.HCM
- **Lớp:** 23C01
- **Môn học:** Lịch sử Đảng Cộng sản Việt Nam
- **Giảng viên hướng dẫn:** Trần Thị Châu

---

## 2. Mục tiêu sản phẩm

Một website tĩnh, tiếng Việt, giúp người xem **đặt câu hỏi và nhận câu trả lời** về Bảo tàng Chứng tích chiến tranh
(lịch sử hình thành, các chuyên đề trưng bày, hiện vật, thông tin tham quan), đồng thời gắn nội dung với
**bối cảnh lịch sử cuộc kháng chiến chống Mỹ, cứu nước dưới sự lãnh đạo của Đảng**.

Nguyên tắc quan trọng nhất: **không bịa thông tin**. Mọi câu trả lời lấy từ kho Q&A soạn sẵn, mỗi câu có nguồn.
Nếu không tìm được câu phù hợp, web nói rõ là chưa có dữ liệu và mời người dùng gửi câu hỏi.

---

## 3. Công nghệ

- **HTML + CSS + JavaScript thuần** (không framework, không bước build).
- Dữ liệu lưu trong các file **JSON** ở thư mục `data/`.
- Tìm kiếm câu trả lời: viết hàm so khớp từ khóa có **bỏ dấu tiếng Việt** (chuẩn hóa `normalize('NFD')`, bỏ dấu, chữ thường, `đ → d`),
  chấm điểm theo số từ khóa trùng + độ trùng với câu hỏi mẫu. Không dùng thư viện ngoài
  (nếu muốn fuzzy search tốt hơn có thể dùng Fuse.js qua CDN `cdn.jsdelivr.net`, nhưng phải chạy được khi không có mạng ở chế độ cơ bản).
- Chạy thử: mở `index.html` bằng extension **Live Server** của VSCode (vì `fetch()` file JSON cần chạy qua server, không mở trực tiếp `file://`).
- Deploy: **GitHub Pages** (miễn phí).

---

## 4. Cấu trúc thư mục

```
bao-tang-chung-tich/
├── index.html            # Trang chủ + khung hỏi đáp (trang chính)
├── gioi-thieu.html       # Giới thiệu bảo tàng
├── dong-thoi-gian.html   # Dòng thời gian lịch sử
├── trac-nghiem.html      # Trắc nghiệm Lịch sử Đảng
├── tham-quan.html        # Bản đồ & thông tin tham quan
├── nguon.html            # Nguồn tham khảo
├── nhom.html             # Giới thiệu nhóm, phân công, lớp, trường
├── chuyen-de.html        # Trang giới thiệu chi tiết một chuyên đề (?id=...)
├── css/
│   └── style.css         # Biến màu, chế độ sáng/tối, responsive
├── js/
│   ├── common.js         # Header/footer dùng chung, nút sáng/tối
│   ├── qa.js             # Logic tìm câu trả lời
│   ├── quiz.js           # Logic trắc nghiệm
│   ├── chuyen-de.js      # Render trang chuyên đề
│   └── timeline.js       # Render dòng thời gian
├── data/
│   ├── qa.json           # Kho câu hỏi – câu trả lời
│   ├── quiz.json         # Câu hỏi trắc nghiệm
│   ├── timeline.json     # Các mốc thời gian
│   ├── sources.json      # Danh sách nguồn
│   ├── chuyen-de.json    # Nội dung các chuyên đề
│   ├── album.json        # Album ảnh nhóm chụp
│   └── nguon-anh.json    # Ghi công ảnh lấy từ mạng
├── assets/
│   └── img/              # Ảnh (chỉ dùng ảnh tự chụp hoặc ảnh có giấy phép rõ ràng)
└── README.md
```

---

## 5. Các trang và tính năng

### 5.1. Trang chủ – Hỏi đáp (`index.html`)
- Banner ngắn: tên bảo tàng + câu giới thiệu + ô nhập câu hỏi lớn ở giữa.
- Giao diện kiểu khung chat: câu hỏi người dùng bên phải, câu trả lời bên trái.
- Mỗi câu trả lời hiển thị: nội dung, **nhãn chủ đề**, ảnh minh họa và 2–3 **câu hỏi liên quan** có thể bấm (nguồn chỉ ghi ở trang Nguồn).
- **Câu hỏi gợi ý** theo chủ đề (dạng nút): Lịch sử hình thành · Trưng bày · Chất độc da cam · Nhà tù · Tham quan · Lịch sử Đảng.
- **Lịch sử câu đã hỏi** lưu bằng `localStorage` (bọc `try/catch`), có nút xóa lịch sử.
- Nếu điểm khớp thấp hơn ngưỡng: trả lời _"Xin lỗi, hiện chưa có thông tin cho câu hỏi này"_ + gợi ý 3 câu gần nhất.

### 5.2. Giới thiệu bảo tàng (`gioi-thieu.html`)
- Tóm tắt lịch sử hình thành, các lần đổi tên, ý nghĩa.
- Các chuyên đề trưng bày (thẻ sinh từ `data/chuyen-de.json`); bấm vào thẻ mở trang `chuyen-de.html?id=...`
  giới thiệu chi tiết khu trưng bày, kèm ảnh nhóm chụp (bấm để phóng to) và câu hỏi liên quan.
- **Cảnh báo nội dung nhạy cảm** (hình ảnh thương tật, chất độc da cam) – nên lưu ý với trẻ nhỏ.

### 5.3. Dòng thời gian (`dong-thoi-gian.html`)
- Dòng thời gian dọc, 2 lớp mốc phân biệt bằng màu:
  - **Lịch sử Đảng & cuộc kháng chiến** (1930, 1945, 1954, 1959–1960 Nghị quyết 15, 1965, 1968, 1972, 1973 Hiệp định Paris, 30/4/1975…)
  - **Lịch sử bảo tàng** (1975, 1990, 1995, 1998, 2025…)
- Có bộ lọc: Tất cả / Lịch sử Đảng / Bảo tàng.
- Bấm vào mốc → mở rộng ảnh minh họa và mô tả chi tiết.

### 5.4. Trắc nghiệm Lịch sử Đảng (`trac-nghiem.html`)
- Chỉ hỏi về Lịch sử Đảng (trọng tâm giai đoạn 1954–1975), không hỏi về bảo tàng.
- 15–20 câu, mỗi lượt lấy ngẫu nhiên 10 câu.
- Mỗi câu 4 đáp án, chọn xong hiện đúng/sai + giải thích ngắn.
- Cuối bài: điểm số, nút "Làm lại", xem lại các câu sai.
- Lưu điểm cao nhất bằng `localStorage`.

### 5.5. Bản đồ & thông tin tham quan (`tham-quan.html`)
- Nhúng Google Maps (iframe embed) vị trí bảo tàng.
- Thông tin cơ bản: giờ mở cửa và địa chỉ.
- Học sinh, sinh viên được miễn vé từ 1/10/2026 (mang CCCD và thẻ HS/SV).
- Lưu ý khi tham quan.
- Album toàn bộ ảnh nhóm chụp (`data/album.json`), bấm để phóng to.

### 5.6. Nguồn tham khảo (`nguon.html`)
- Đọc từ `data/sources.json`, nhóm theo loại: Giáo trình · Trang chính thức · Báo chí · Khác.
- Trình bày theo kiểu trích dẫn (tác giả, tên, năm, link).
- Mục **Nguồn ảnh** liệt kê ảnh lấy từ Wikimedia Commons (`data/nguon-anh.json`).
- Đây là trang duy nhất ghi nguồn; các trang khác không hiển thị nguồn.

### 5.7. Giới thiệu nhóm (`nhom.html`)
- Thẻ thành viên: họ tên, MSSV, bảng phân công chia đều 50/50 (gồm cả viết báo cáo).
- Thông tin lớp 23C01, trường ĐH KHTN – ĐHQG-HCM, môn học, giảng viên.

### 5.8. Tính năng chung
- **Chế độ sáng/tối**: nút ở header, nhớ lựa chọn bằng `localStorage`, mặc định theo `prefers-color-scheme`.
- **Responsive / mobile**: menu thu gọn (hamburger) dưới 768px; khung chat full màn hình trên điện thoại.
- Header + footer giống nhau ở mọi trang (sinh bằng `common.js`). Footer ghi tên nhóm, lớp, trường, môn.
- Phong cách: trang nghiêm, tôn trọng — tông màu trầm (xám đá, đỏ sẫm, vàng đồng), font có hỗ trợ tiếng Việt
  (ví dụ Be Vietnam Pro hoặc Noto Serif qua Google Fonts), không dùng hiệu ứng lòe loẹt.
- Khả năng truy cập: đủ tương phản, có `alt` cho ảnh, điều khiển được bằng bàn phím.

---

## 6. Định dạng dữ liệu

### `data/qa.json`
```json
[
  {
    "id": "ls-01",
    "chu_de": "Lịch sử hình thành",
    "cau_hoi": "Bảo tàng Chứng tích chiến tranh được thành lập khi nào?",
    "cau_hoi_khac": ["Bảo tàng ra đời năm nào?", "Ngày thành lập bảo tàng"],
    "tu_khoa": ["thành lập", "ra đời", "năm", "1975"],
    "tra_loi": "Bảo tàng được thành lập ngày 4/9/1975, chỉ vài tháng sau ngày giải phóng miền Nam.",
    "nguon": ["sggp-50nam"],
    "lien_quan": ["ls-02", "ls-03"]
  }
]
```

### `data/quiz.json`
```json
[
  {
    "id": "q01",
    "cau_hoi": "Bảo tàng chính thức mang tên 'Bảo tàng Chứng tích chiến tranh' từ năm nào?",
    "dap_an": ["1975", "1990", "1995", "2005"],
    "dung": 2,
    "giai_thich": "Năm 1995, đơn vị chính thức mang tên Bảo tàng Chứng tích chiến tranh."
  }
]
```

### `data/timeline.json`
```json
[
  { "nam": "1975", "ngay": "04/09/1975", "loai": "bao-tang",
    "tieu_de": "Thành lập Nhà trưng bày", "mo_ta": "...", "nguon": ["sggp-50nam"] }
]
```
`loai` là `"dang"` (Lịch sử Đảng/kháng chiến) hoặc `"bao-tang"`.

### `data/sources.json`
```json
[
  { "id": "sggp-50nam", "loai": "Báo chí",
    "ten": "Bảo tàng Chứng tích Chiến tranh kỷ niệm 50 năm thành lập",
    "noi_dang": "Báo Sài Gòn Giải Phóng",
    "url": "https://www.sggp.org.vn/bao-tang-chung-tich-chien-tranh-ky-niem-50-nam-thanh-lap-post811588.html" }
]
```

---

## 7. Dữ liệu khởi đầu (đã đối chiếu nguồn, tháng 12/2026)

Claude Code dùng các thông tin dưới đây để soạn **ít nhất 40 cặp Q&A**, **15–20 câu trắc nghiệm** và **dòng thời gian**.
Phần nào **không có trong danh sách này hoặc trong giáo trình** thì **không tự viết ra**.

**Về bảo tàng**
- Tên tiếng Anh: War Remnants Museum. Trực thuộc Sở Văn hóa và Thể thao TP.HCM.
- Địa chỉ: **28 Võ Văn Tần, phường Xuân Hòa, TP.HCM** (trước sắp xếp đơn vị hành chính 2025 là Phường Võ Thị Sáu, Quận 3).
- Thành lập **4/9/1975**, tên ban đầu "Nhà trưng bày tội ác Mỹ – ngụy".
- Năm **1990** đổi tên thành "Nhà trưng bày tội ác chiến tranh xâm lược".
- Năm **1995** chính thức mang tên **Bảo tàng Chứng tích chiến tranh**.
- Năm **1998** trở thành thành viên Mạng lưới Bảo tàng vì Hòa bình thế giới (INMP); cũng là thành viên ICOM.
- Ngày **4/9/2025** kỷ niệm 50 năm thành lập; định hướng trở thành "Bảo tàng vì Hòa bình". Dịp 50 năm Giải phóng miền Nam, bảo tàng ra mắt bộ nhận diện với thông điệp **"Vì yêu thương là chiến thắng"**.
- Lưu giữ **hơn 20.000** hiện vật, phim ảnh, tài liệu.
- Năm 2025 đón **hơn 1,4 triệu** lượt khách.
- Ý nghĩa sự đổi tên từ "tội ác" sang "chứng tích": chuyển từ tố cáo trực diện sang để hiện vật, tư liệu tự nói lên sự thật; phản ánh quá trình đổi mới tư duy và hội nhập.
- Các chuyên đề trưng bày (tên cần nhóm đối chiếu khi tham quan): "Hồi niệm" (ảnh của các phóng viên đã hy sinh), "Việt Nam: Chiến tranh và Hòa bình", "Hậu quả chất độc da cam trong chiến tranh Việt Nam", "Chế độ nhà tù" (mô hình chuồng cọp Côn Đảo), phong trào thế giới ủng hộ Việt Nam kháng chiến, chứng tích tội ác chiến tranh xâm lược.
- Từ 10/2/2026 bảo tàng có **bán vé trực tuyến**. Có chương trình tham quan đêm **"Đêm ký ức – Ước vọng hòa bình"** (mở bán từ 1/12).

**Thông tin tham quan**
- Giờ mở cửa: 7:30 – 17:30 tất cả các ngày; quầy vé đóng lúc 17:00.
- Giá vé phổ thông: 60.000đ/người/lượt.
- Từ **1/10/2026**, học sinh, sinh viên được **miễn vé** (mang CCCD và thẻ HS/SV, có thể đăng ký vé trực tuyến trước). Miễn vé cho trẻ em, người khuyết tật đặc biệt nặng, hộ nghèo, cận nghèo; giảm 50% cho người cao tuổi, người có công… (Tuổi Trẻ, QĐND, VOH).
- Cách Dinh Độc Lập khoảng 10–15 phút đi bộ.

**Nội dung Lịch sử Đảng gắn với bảo tàng** (lấy theo giáo trình Lịch sử Đảng Cộng sản Việt Nam của Bộ GD&ĐT, chương 2 – giai đoạn 1954–1975)
- Đường lối tiến hành đồng thời hai chiến lược cách mạng ở hai miền (Đại hội III, 9/1960).
- Nghị quyết 15 (1959) và phong trào Đồng khởi (1960).
- Các chiến lược chiến tranh của Mỹ: "Chiến tranh đặc biệt", "Chiến tranh cục bộ", "Việt Nam hóa chiến tranh".
- Tổng tiến công và nổi dậy Tết Mậu Thân 1968; Hiệp định Paris 27/1/1973; Chiến dịch Hồ Chí Minh, 30/4/1975.
- Ý nghĩa lịch sử và bài học kinh nghiệm của cuộc kháng chiến chống Mỹ, cứu nước.
- Liên hệ: bảo tàng là nơi lưu giữ chứng tích về cái giá của chiến tranh, giáo dục truyền thống và khát vọng hòa bình.

**Nguồn đã dùng (đưa vào `sources.json`)**
- Báo SGGP – "Bảo tàng Chứng tích Chiến tranh kỷ niệm 50 năm thành lập": https://www.sggp.org.vn/bao-tang-chung-tich-chien-tranh-ky-niem-50-nam-thanh-lap-post811588.html
- Báo SGGP – "Bảo tàng Chứng tích Chiến tranh vận hành hệ thống bán vé trực tuyến": https://www.sggp.org.vn/bao-tang-chung-tich-chien-tranh-van-hanh-he-thong-ban-ve-truc-tuyen-post838106.html
- Báo SGGP – "Bảo tàng Chứng tích chiến tranh: Không gian đối thoại và hòa giải": https://www.sggp.org.vn/bao-tang-chung-tich-chien-tranh-khong-gian-doi-thoai-va-hoa-giai-post811922.html
- Báo Nhân Dân – "Bảo tàng vì hòa bình": https://nhandan.vn/ocop/bao-tang-vi-hoa-binh-post906525.html
- Vietnam Airlines – Cẩm nang bảo tàng TP.HCM: https://www.vietnamairlines.com/hk/vi/plan-book/travel/travel-guide/museum-in-ho-chi-minh
- Wikipedia – War Remnants Museum: https://en.wikipedia.org/wiki/War_Remnants_Museum
- Giáo trình Lịch sử Đảng Cộng sản Việt Nam (Bộ GD&ĐT, NXB Chính trị quốc gia Sự thật, 2021)
- Báo Tuổi Trẻ, QĐND, VOH – tin miễn vé bảo tàng cho học sinh, sinh viên từ 1/10/2026
- Website chính thức baotangchungtichchientranh.vn; bảng lộ trình, sơ đồ và bảng chú thích nhóm chụp khi tham quan

---

## 8. Kế hoạch thực hiện (Claude Code làm lần lượt)

1. **Khung dự án**: tạo cấu trúc thư mục, `style.css` (biến màu sáng/tối, responsive), `common.js` (header, menu, footer, nút sáng/tối). Tạo đủ các trang với nội dung tạm.
2. **Dữ liệu**: soạn `sources.json`, `timeline.json`, `qa.json` (≥ 40 câu, chia đều các chủ đề), `quiz.json` (15–20 câu) từ mục 7.
3. **Hỏi đáp**: viết `qa.js` (chuẩn hóa tiếng Việt, chấm điểm, ngưỡng, câu liên quan, gợi ý theo chủ đề, lịch sử hỏi).
4. **Các trang nội dung**: Giới thiệu, Dòng thời gian (có bộ lọc), Tham quan (bản đồ), Nguồn, Nhóm.
5. **Trắc nghiệm**: `quiz.js` (random 10 câu, chấm điểm, xem lại câu sai, điểm cao nhất).
6. **Chuyên đề & album**: trang `chuyen-de.html`, album ảnh nhóm chụp, ảnh minh họa dòng thời gian.
7. **Kiểm tra**: thử 20 câu hỏi mẫu (có dấu, không dấu, viết tắt, sai chính tả nhẹ), kiểm tra trên màn hình điện thoại, chế độ tối, không lỗi console, mọi link nguồn hoạt động.
8. **Deploy**: hướng dẫn đưa lên GitHub Pages (tạo repo, push, bật Pages ở Settings → Pages).

---

## 9. Yêu cầu khi Claude Code làm việc

- Viết toàn bộ giao diện và nội dung bằng **tiếng Việt có dấu**.
- **Không tự bịa** số liệu, ngày tháng, tên hiện vật. Chỉ dùng mục 7, giáo trình và tư liệu nhóm chụp khi tham quan.
- Mỗi câu trả lời trong `qa.json` phải có ít nhất 1 nguồn trong `sources.json`. Nguồn chỉ hiển thị ở trang Nguồn.
- Văn phong trang trọng, khách quan, phù hợp môn Lịch sử Đảng.
- Ưu tiên ảnh nhóm tự chụp; ảnh lấy từ mạng phải có giấy phép tự do và được ghi công ở `data/nguon-anh.json`.
- Code có chú thích tiếng Việt ở các hàm chính để nhóm dễ thuyết trình.
- Sau mỗi bước trong mục 8, **dừng lại và báo cáo** những gì đã làm.

---

## 10. Việc nhóm cần tự làm

- [x] Điền tên giảng viên, phân công thành viên ở `nhom.html`.
- [x] Kiểm tra giá vé và giờ mở cửa hiện hành.
- [x] Thêm ảnh tự chụp khi tham quan vào `assets/img/album/`.
- [ ] Viết báo cáo theo phân công ở trang Nhóm.
- [ ] Đọc lại toàn bộ Q&A, sửa cho khớp giáo trình trước khi nộp.
