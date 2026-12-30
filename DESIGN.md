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
- Mỗi card có hai bản: desktop rộng 1000, mobile rộng 640 (`-mobile.svg`), đổi ở 640px
- Ảnh project tràn sát mép card. ZuniOS có tấm wanted, Bọ Chán có bong bóng chat (kem là Bọ, cam là khách) để đọc ra là chatbot
- Stack chia nhóm Languages, Tools, Data; ô giãn cho mỗi hàng vừa khít card
- Chuyển động: Zuni đứng thở, vệt sáng trên chữ Dozun, ba chấm Bọ đang gõ; tắt khi máy bật giảm chuyển động
- Con rắn: màu đồng, đặt trong `.github/workflows/ani-snake.yml`

## Thứ tự trang
Header → 3 nút → Projects → Stack → GitHub (streak và đảo 3D chung một card) → con rắn

## Dựng lại
- Header: `node scripts/build-profile-header.mjs`
- Nút, stack, project: `node scripts/build-profile-panels.mjs`
- Card GitHub: `node scripts/build-activity.mjs` (cần `gh` đã đăng nhập). `github-activity.yml` tự chạy mỗi ngày lúc 18:00 UTC
