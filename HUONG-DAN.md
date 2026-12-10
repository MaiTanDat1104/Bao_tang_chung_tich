# Hướng dẫn chạy, cập nhật và đưa web lên mạng

## 1. Chạy thử trên máy

1. Mở thư mục `bao-tang-chung-tich` trong VSCode.
2. Cài extension **Live Server** (tác giả Ritwick Dey).
3. Bấm chuột phải vào `index.html`, chọn **Open with Live Server**.

> Không mở file bằng cách bấm đúp (`file://...`). Trình duyệt sẽ chặn việc đọc file JSON và web báo "Không tải được dữ liệu".

## 2. Việc nhóm cần làm trước khi nộp

| Việc | Sửa ở đâu |
|---|---|
| Chụp ảnh khi tham quan | Xem danh sách ở [assets/img/DANH-SACH-ANH.md](assets/img/DANH-SACH-ANH.md). Đổi tên ảnh đúng như danh sách rồi chép vào `assets/img/`, web sẽ tự hiện ảnh |
| Dán link Google Form | `gop-y.html`, biến `GOOGLE_FORM_URL` ở đầu file |
| Phân công thành viên, lý do chọn đề tài, ngày tham quan | `nhom.html` (tìm chữ `TODO`) |
| Kiểm tra giá vé, giờ mở cửa | `tham-quan.html` và các câu `tq-02`, `tq-03`, `tq-04` trong `data/qa.json` |
| Rà soát các câu có `"ghi_chu": "TODO..."` | `data/qa.json`. Kiểm tra xong thì xóa dòng `ghi_chu`, khi đó ghi chú cũng biến mất trên web |
| Đối chiếu phần Lịch sử Đảng với giáo trình | Các câu `dg-01` … `dg-13`, `data/timeline.json`, `data/quiz.json` |

Mẹo: trong VSCode, bấm `Ctrl+Shift+F` và tìm `TODO` để thấy mọi chỗ cần bổ sung.

## 3. Thêm hoặc sửa câu hỏi – trả lời

Mỗi câu trong `data/qa.json` có các trường sau:

- `id`: mã duy nhất, ví dụ `tq-08`;
- `chu_de`: một trong 6 chủ đề (Lịch sử hình thành, Trưng bày, Chất độc da cam, Nhà tù, Tham quan, Lịch sử Đảng);
- `cau_hoi` và `cau_hoi_khac`: câu hỏi mẫu. Càng nhiều cách hỏi thì web càng dễ nhận ra câu hỏi của người xem;
- `tu_khoa`: các từ khóa quan trọng;
- `tra_loi`, `nguon` (mã nguồn trong `data/sources.json`), `lien_quan` (mã các câu liên quan), `anh` (mã ảnh trong `data/anh.json`).

Sau khi sửa dữ liệu, nếu máy có cài Node.js thì chạy hai lệnh sau:

```bash
node tools/kiem-tra-du-lieu.js     # kiểm tra mã nguồn, mã ảnh, câu liên quan và sinh lại danh sách ảnh
node tools/kiem-thu-hoi-dap.js     # thử 37 câu hỏi mẫu (có dấu, không dấu, viết tắt, sai chính tả)
```

## 4. Đưa lên GitHub Pages (miễn phí)

1. Tạo tài khoản tại https://github.com (nếu chưa có).
2. Bấm **New repository**, đặt tên ví dụ `bao-tang-chung-tich`, chọn **Public** rồi bấm **Create repository**.
3. Mở Terminal trong VSCode tại thư mục dự án và chạy:

   ```bash
   git init
   git add .
   git commit -m "Web hỏi đáp Bảo tàng Chứng tích chiến tranh"
   git branch -M main
   git remote add origin https://github.com/<ten-tai-khoan>/bao-tang-chung-tich.git
   git push -u origin main
   ```

   Cách khác nếu không dùng git: trên trang repository, bấm **Add file → Upload files** rồi kéo thả toàn bộ thư mục vào.
4. Trên GitHub, vào **Settings → Pages**. Ở mục **Source** chọn **Deploy from a branch**, Branch chọn **main**, thư mục **/(root)**, rồi bấm **Save**.
5. Đợi 1–2 phút. Web sẽ có địa chỉ `https://<ten-tai-khoan>.github.io/bao-tang-chung-tich/`.
6. Mỗi lần sửa xong, chạy `git add . && git commit -m "Cập nhật" && git push` để web tự cập nhật.

> Ảnh nên giảm dung lượng xuống dưới ~400 KB mỗi ảnh (ví dụ dùng https://squoosh.app) để web tải nhanh.
