# Lắp thẻ premium vào web Đỗ Đại Học

Gói này đã có mặt thẻ React, màn nhận thẻ, hình Canvas, CSS và đoạn nối dữ liệu của màn Hôm nay. Bản cần áp dụng cho web mới là `tich-hop-the-premium.patch`. Mở `demo-kich-hoat-the.html` để thử nhận thẻ và `demo-the-premium.html` để đối chiếu cả chín mẫu mặt thẻ.

## Áp dụng bản nối có sẵn

Mở thư mục `D:/dodaihoc/app-thuong-mai`. Kiểm tra thay đổi đang làm của người dùng rồi chạy hai lệnh sau theo thứ tự. Lệnh đầu kiểm tra bản nối với checkout hiện tại.

```powershell
git apply --check "D:/card_edit/tich-hop-the-premium.patch"
git apply "D:/card_edit/tich-hop-the-premium.patch"
```

Bản nối được chuẩn bị từ commit `a44fa8f`. Nếu checkout đã đổi ngay chỗ gắn thẻ, giữ các thay đổi đang làm và chuyển đúng những đoạn nối nhỏ trong patch sang cấu trúc hiện tại. Thư mục `src/tm/the-premium` là mặt thẻ đã hoàn thiện để đưa nguyên vào repo. Nếu chuyển gói qua máy khác, dùng đường dẫn đến file patch đã giải nén.

Nếu web đã cài bản có nhịp quét 820 ms, áp dụng `cap-nhat-kich-hoat-the.patch`. Với bản cũ hơn, áp dụng `cap-nhat-chuyen-dong.patch` trước, rồi áp dụng `cap-nhat-kich-hoat-the.patch`. Dùng `git apply --check` cho mỗi bản vá trước khi áp dụng.

Nếu đã có màn nhận thẻ, chỉ cần áp dụng `cap-nhat-nghieng-the.patch` để thêm cảm biến. Nếu vừa nâng cấp từ bản cũ, áp dụng bản vá này sau hai bước trên. Bản vá đầy đủ đã gồm cả ba thay đổi.

Nếu đã có cảm biến, dùng `cap-nhat-quet-the.patch` để cập nhật bề mặt thẻ, đầu đọc và âm thanh quẹt. Bản vá này là bước cuối nếu nâng cấp từ một bản cũ hơn.

## Kiểm tra trong web

```powershell
npx tsc -p tsconfig.app.json --noEmit
npx vitest run tests/tm-hom-nay-the.test.tsx tests/tm-chao-ho-so.test.tsx
npm run check:mau
```

Khi kiểm tra bản build GitHub Pages trên PowerShell, đặt biến môi trường theo cú pháp Windows.

```powershell
npx tsc -b
$env:GITHUB_PAGES = 'true'
npx vite build
npm run kiem:sw
Remove-Item Env:GITHUB_PAGES
```

Trên màn **Hôm nay**, thẻ Hóa nhận lớp, tên, trạng thái, dư nợ, hạn trả và số liệu đang được web tính. Rê chuột hoặc vuốt ngang trên thẻ để xem ánh kim. Chạm nhẹ hoặc bấm Enter trên mặt thẻ để mở Bản đồ. Hai nút bên dưới dùng để lật và quét sáng. Dải đếm ngược vẫn do màn hiện tại hiển thị. Khi học sinh đang xem dây chuyền, có thể mở lại sơ đồ và thao tác với từng thiết bị qua phần **Dây chuyền phản ứng**.

Nút **Thử quét sáng** chạy một đoạn khoảng 820 ms. Các tư thế chính nằm trong `nhip-the.ts`, được nội suy theo thời gian thật. Toán quét ánh sáng qua các mặt cắt, Lý truyền một xung giữa hai cực và Hóa làm sáng từng nhóm liên kết. Đoạn chỉ phát khi bấm. Có chế độ giảm chuyển động và dấu sáng tĩnh ngắn. HTML so sánh và component trên web dùng chung mã dựng chuyển động.

Màn nhận thẻ xuất hiện trong bước **Thẻ của em đã mở**, sau khi hệ thống xác nhận tạo hồ sơ và web lưu phiên thành công. Khe đọc sáng theo quãng kéo và hút nhẹ thẻ về giữa. Khi mép dưới đến khe, thẻ tự bắt, đọc và bật trở lại trong khoảng 1,1 giây. **Nhận thẻ** dùng chung luồng đọc cho thao tác bấm. **Âm quẹt** mặc định tắt. **Học tiếp ngay** gọi thẳng luồng học hiện tại. Bản HTML thử cả ba môn bằng dữ liệu mẫu. Bước tạo hồ sơ hiện tại của app gắn thẻ Hóa bằng dữ liệu đã có.

Trên điện thoại mở trang qua HTTPS, mặt thẻ lấy góc cầm ban đầu làm mốc rồi nghiêng theo hai trục của màn hình. Trình duyệt cần quyền sẽ hiện nút **Bật nghiêng theo máy**. Trong lúc vuốt hoặc kéo thẻ, ngón tay điều khiển góc nghiêng. Chế độ giảm chuyển động tạm dừng cảm biến.

## Gắn Toán và Lý khi có dữ liệu môn

Nhập `TheMonPremium` từ `src/tm/the-premium/TheMonPremium.tsx` và truyền `duLieu.mon` là `toan`, `ly` hoặc `hoa`. Component đọc các trường sau.

| Trường | Dữ liệu cần truyền |
| --- | --- |
| `mon`, `khoi`, `ten` | Môn thật, lớp và tên từ hồ sơ |
| `trangThai` | Chữ trạng thái và loại `het-han`, `no`, `xong` hoặc `thuong` |
| `chiSo` | `nhan`, `giaTri`, `donVi` và `moTaGon` cho số lớn |
| `han` | `nhan` và `giaTri` đã định dạng theo màn |
| `thongKe` | Tối đa 4 dòng ưu tiên để hiện ở mặt sau |

`bienThe` nhận `holo` (mặc định đang dùng ở Hôm nay), `metal` hoặc `pearl`. `doLapLanh` nhận 0–100 và mặc định là 86. `onMoBanDo` nhận callback điều hướng sẵn có. Toán và Lý dùng cùng component và thuật toán bố cục, mỗi môn có bảng màu và hình riêng. Checkout mục tiêu hiện cung cấp thẻ Hóa ở màn này.

Component dùng CSS cách ly trong Shadow DOM, Canvas và React sẵn có. Hình được dựng tại chỗ. Chế độ giảm chuyển động của hệ điều hành và chế độ máy yếu của web được áp dụng tự động.
