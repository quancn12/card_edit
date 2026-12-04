# Nghiên cứu studio hoạt hình cho thẻ Toán, Lý, Hóa

## Studio và mã nguồn Trung Quốc

### Ant Group · Galacean Effects

**Phù hợp để dựng một đoạn kích hoạt ngắn.** Galacean Effects là trình biên tập trực tuyến xuất cảnh JSON. Runtime MIT `@galacean/effects` đọc cảnh qua `Player.loadScene()` và hỗ trợ hoạt ảnh theo lớp, hạt và timeline. Có thể dựng một chuỗi gồm vệt sáng chạy theo viền, chuyển động của vật thể chính và một nhịp lắng. Cấu hình kích hoạt khi bấm có thể do trang HTML điều khiển. [Trình biên tập](https://www.galacean.com/effects/) · [Runtime và ví dụ nhúng](https://github.com/galacean/effects-runtime#usage) · [Timeline và hạt](https://github.com/galacean/effects-runtime/releases) · [Giấy phép MIT của runtime](https://github.com/galacean/effects-runtime/blob/main/LICENSE)

### Ant Group · Galacean Engine

**Phù hợp khi cần ánh phản xạ và vật thể 3D phản hồi trực tiếp.** Engine TypeScript dùng WebGL, hỗ trợ 2D, 3D, glTF và vật lý. Trình biên tập web có các bảng chỉnh cảnh, vật liệu, shader, hạt và animation. Vật liệu PBR có hiệu ứng giao thoa màng mỏng, cho màu thay đổi theo góc nhìn và ánh sáng. Texture riêng có thể điều khiển cường độ và độ dày màng. Với thẻ học, có thể giới hạn ánh đổi màu ở viền hoặc các vùng dập nổi, rồi xoay riêng vật thể minh họa bằng chuột hoặc chạm. [Nhóm Galacean tại Ant Group](https://galacean.antgroup.com/engine/en/about/) · [Engine MIT](https://github.com/galacean/engine) · [Trình biên tập web](https://galacean.antgroup.com/engine/en/) · [Vật liệu PBR](https://galacean.antgroup.com/engine/en/docs/graphics/material/builtinShaders/pbr/) · [Pointer](https://galacean.antgroup.com/engine/en/docs/input/pointer/)

### Tencent · PAGExporter, PAGViewer và libpag

**Phù hợp với đoạn hiệu ứng dựng sẵn trong After Effects.** PAGExporter xuất `.pag` từ After Effects theo chế độ vector hoặc kết hợp vector với lớp đã dựng sẵn. PAGViewer dùng để duyệt, kiểm tra vùng trong suốt và phân tích hiệu năng. libpag là SDK kết xuất Apache-2.0. Trên web, SDK dùng WebAssembly và WebGL. Một đoạn kích hoạt ngắn có thể phát khi bấm thẻ. Tài liệu web lưu ý lớp BMP pre-composition có thể cần tương tác người dùng mới phát được trên một số thiết bị di động và khuyến nghị hạn chế phát nhiều `PAGView` đồng thời. [Repo và giấy phép](https://github.com/Tencent/libpag#license) · [PAGExporter](https://github.com/Tencent/libpag/blob/main/exporter/README.md) · [PAGViewer](https://pag.io/docs/en/pag-viewer.html) · [Hướng dẫn nhúng web](https://github.com/Tencent/libpag/blob/main/web/README.md)

### OpenMotion · Yuan-Man, Thượng Hải

**Phù hợp để thử nhịp chuyển động và chỉnh keyframe ngay trên một canvas web.** Repo MIT có trình chỉnh timeline, lớp, cắt nét theo đường dẫn, motion blur và các hiệu ứng SVG. Tài liệu dự án liệt kê đầu ra HTML/CSS, React và video. Đây là một hướng để thử cảnh đường hình học được vẽ dần hoặc các lớp chuyển động theo nhau. Khả năng xuất và độ ổn định của trình chỉnh sửa được ghi nhận theo tài liệu dự án. [Tác giả](https://github.com/Yuan-ManX) · [Tài liệu chính thức](https://github.com/Yuan-ManX/open-motion/blob/main/README_CN.md) · [Giấy phép MIT](https://github.com/Yuan-ManX/open-motion/blob/main/LICENSE)

### Cocos Creator và Cocos Engine · Xiamen Yaji

**Phù hợp khi thẻ phát triển thành một bài mô phỏng có cảnh, điều khiển hoặc vật lý.** Cocos Creator có bảng animation tạo và xem trước clip theo keyframe, kể cả animation thông số vật liệu. Repo mã nguồn là runtime Cocos Engine, có giấy phép MIT ở bản 3.8.9. Creator có quy trình build riêng cho Web Mobile và Web Desktop. [Đội ngũ phát triển](https://www.cocos.com/en/about) · [Repo runtime](https://github.com/cocos/cocos-engine) · [Giấy phép runtime](https://github.com/cocos/cocos-engine/blob/v3.8.9/LICENSE.md) · [Bảng Animation](https://docs.cocos.com/creator/3.8/manual/en/animation/animation.html) · [Xuất bản web](https://docs.cocos.com/creator/3.8/manual/en/editor/publish/publish-web.html)

## Áp dụng vào bản xem HTML

- **Chất liệu thẻ.** Tách nền, viền ánh kim và minh họa. Cho vệt phản sáng di chuyển theo vị trí trỏ và họa tiết ánh kim đổi theo góc. Dùng mặt nạ cho vùng phản sáng để chữ và đường nét chính giữ tương phản. Holographic Material Lab cho xem cùng một thẻ CSS và WebGL nghiêng đồng bộ, kèm các lớp họa tiết ánh kim, cầu vồng và độ bóng. [Mô tả của tác giả](https://farl.github.io/en/docs/holographic-material-demo) · [Bản xem tương tác](https://holographic-material-demo.pages.dev/)
- **Hoạt ảnh theo nội dung.** Toán có thể cho hình hình học tự dựng theo từng nét. Lý có thể cho một xung chạy qua các đường trường hoặc một tia đi qua lăng kính. Hóa có thể cho cấu trúc phân tử xoay nhẹ rồi lần lượt làm sáng các liên kết. Mỗi thẻ có thể cho xem vật thể chính ở trạng thái đứng yên trước, sau đó dùng một chuyển động có điểm bắt đầu và kết thúc rõ khi bấm.
- **Cách chọn công cụ.** Với một trang xem ba thẻ, CSS và JavaScript có thể xử lý nghiêng thẻ, mặt nạ ánh kim và phản hồi chuột hoặc chạm. Dùng Galacean Effects khi cần biên tập lại nhiều cảnh kích hoạt trực quan. Dùng Galacean Engine khi góc nhìn, ánh sáng hoặc một mô hình 3D có vai trò trong cách học sinh khám phá nội dung.

## Cảm giác quẹt và vật liệu thẻ

- **Apple Wallet.** Người dùng đưa điện thoại lại gần đầu đọc và chờ dấu xác nhận. Với thẻ Đỗ Đại Học, khe đọc sáng dần khi thẻ tới gần, bắt thẻ khi mép dưới tới khe và giữ dấu xác nhận sau khi đọc. [Apple Support](https://support.apple.com/en-me/102626)
- **Android.** Hướng dẫn phản hồi phân biệt việc đi qua ngưỡng với xác nhận hoàn tất. Ở bản demo, quãng đầu còn kéo ra được. Khấc đọc bắt đầu tại khe và chỉ phát một lần. Phản hồi bằng ánh sáng luôn có, còn tiếng chạm và tiếng xác nhận do người dùng bật. [Android HapticFeedbackConstants](https://developer.android.com/reference/android/view/HapticFeedbackConstants#GESTURE_THRESHOLD_ACTIVATE) · [Android Haptics principles](https://developer.android.com/develop/ui/views/haptics/haptics-principles)
- **Pokémon TCG Pocket.** Phần giới thiệu của The Pokémon Company mô tả cách dùng độ sâu theo lớp và các hiệu ứng riêng theo thẻ. Bản demo dùng họa tiết khắc, hình nổi và vệt phản chiếu riêng để cả ba môn vẫn nhận diện được khi chưa phát hiệu ứng. [The Pokémon Company](https://press.pokemon.com/en/releases/Pokemon-Trading-Card-Game-Pocket-Launches-Today-Offering-a-Fresh-Take-)
