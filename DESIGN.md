# Thiết kế giao diện

Skill evon:ui-ux đọc file này trước khi dựng. Sửa tay được; file trái với code thì code thắng.

## Sản phẩm
- Sản phẩm: README của trang GitHub cá nhân, ghép từ các card SVG
- Người dùng: người ghé profile trên github.com, máy tính và điện thoại
- Việc chính: mở portfolio, xem project, xem stack và hoạt động GitHub

## Giao diện
- Phong cách: "Thế giới Zuni", pixel art cảnh đêm. Card luôn nền tối, dùng chung cho nền sáng và nền tối của GitHub
- Màu và góc pixel: `scripts/pixel.mjs` (bậc góc 4px, viền 2px). Màu nhấn cam Zuni `#f47b39`, cam nhạt `#f5b887`
- Chữ: Arial cho card, Consolas cho `@iamdwn` và chức danh ở header
- Logo ở header kiểu tên game: chữ "Dozun" pixel màu kem, khối nổi viền tối, Zuni ngủ cuộn tròn thay chữ "o", là bản pixel của logo thương hiệu. Lưới 80×20 ô, vẽ trong `scripts/build-profile-header.mjs`
- Logo thương hiệu (Zuni ngủ cuộn tròn) và quy tắc dùng nằm ở repo `dozun-kit`, thư mục `brand/`. README và ZuniOS dùng bản pixel, không dán bản mượt vào cảnh pixel. Dấu trên card ZuniOS (`assets/zunios-logo.svg`) lấy từ `public/brand/zuni-16.svg` của ZuniOS
- Ảnh card ZuniOS (`assets/zunios-island.jpg`) chụp từ zunios.iamdwn.dev ban ngày, cả hòn đảo. ZuniOS đổi giao diện thì chụp lại
- Mỗi card có hai bản: desktop rộng 1000, mobile rộng 640 (`-mobile.svg`), đổi ở 640px
- Card project: cảnh pixel tràn sát mép phải, một vật nằm vắt qua mép cảnh nói project làm gì. CFMS: cửa sổ API; Eco Clothes: hoá đơn liệt kê service; ZuniOS: tấm wanted; Bọ Chán: cửa sổ chat; Caro: cửa sổ console
- Stack chia nhóm Languages, Tools, Data; ô giãn cho mỗi hàng vừa khít card
- Zuni đứng ở header: `assets/zuni-idle.png`, 24 khung 80×80, mười màu theo logo, viền khép kín, ánh trăng trên lưng. Bản máy tính phóng 4 lần cho khớp ô pixel của cảnh, bản điện thoại 3 lần
- Chuyển động: Zuni đứng thở, vẫy đuôi, thỉnh thoảng chớp mắt, vệt sáng trên chữ Dozun (chừa Zuni), ba chấm Bọ đang gõ; tắt khi máy bật giảm chuyển động
- Con rắn: màu đồng, đặt trong `.github/workflows/ani-snake.yml`

## Người dùng dặn
- Bọ Chán là chó robot tai cụp (người dùng chọn): "Bọ Chán" nói lái là "Bạn Chó", nên không vẽ giống cáo, cáo là Zuni. Không dùng ảnh chụp chú cún; vẽ theo kiểu chatbot, có cửa sổ chat. Trang chat phải giống card
- Stack phải chia theo loại

## Thứ tự trang
Header → 3 nút → Projects (CFMS, Eco Clothes, ZuniOS, Bọ Chán, Caro 3x3) → Stack → GitHub (streak và đảo 3D chung một card) → con rắn

## Trang chat Bọ Chán (`index.html`)
- Cửa sổ chat pixel trên nền xanh đêm, chó robot ngồi cạnh trên mặt bàn. Dưới 1000px robot vào trong cửa sổ, chỉ hiện khi chưa có tin nhắn
- Bong bóng kem là Bọ, cam là khách. Màn chào, đang kết nối và lỗi đều là lời của Bọ
- Khung pixel là ảnh chín mảnh viết thẳng trong CSS. `styles.css` lo trang, `chat-theme.css` lo phần bên trong widget Botpress (widget không đọc được `styles.css`)

## Dựng lại
- Robot của trang chat: `node scripts/build-chat-assets.mjs`
- Header: `node scripts/build-profile-header.mjs`
- Nút, stack, project: `node scripts/build-profile-panels.mjs`; cảnh và vật của từng card ở `scripts/scenes.mjs`
- Card GitHub: `node scripts/build-activity.mjs` (cần `gh` đã đăng nhập). `github-activity.yml` tự chạy mỗi ngày lúc 18:00 UTC
