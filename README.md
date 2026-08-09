# ☕ Study Space

**Study Space** is an immersive, retro pixel-art inspired web application designed to help users focus, study, and relax. Built with Next.js, it provides ambient environments and lofi music in a nostalgic, operating-system-like interface.

![Study Space Logo](/public/logo.jpg)

## 🌟 Giai Đoạn 1 (Phase 1) - Hoàn Thành

Dự án đã hoàn tất **Giai đoạn 1 (Phase 1)** với các tính năng cốt lõi sau:

### 1. Kiến trúc & Giao diện (UI/UX)
- **Retro OS Aesthetic**: Giao diện mang đậm phong cách hệ điều hành hoài cổ (window borders, pixel fonts, CRT scanlines).
- **Landing Page Simulator**: Thiết kế landing page với cửa sổ ảo `Study_Space.exe` chứa ảnh pixel góc làm việc tĩnh lặng.
- **Thanh công cụ (Toolbar)**: Thanh taskbar chức năng nổi ở góc màn hình, cho phép điều hướng và chuyển đổi bối cảnh nhanh chóng.

### 2. Hệ thống Background Động (Dynamic Ambient Backgrounds)
- Tích hợp 10+ không gian Pixel Art (Quán Cafe, Rừng tĩnh lặng, Đại dương, Không gian, Trạm vũ trụ, Tuyết rơi...).
- **Seamless Video Looping**: Ứng dụng kỹ thuật `Crossfade Overlay` (mờ chồng) với độ trễ 1.0s và cắt mượt khung hình cuối. Đảm bảo vòng lặp video chạy vô hạn mượt mà, không bị giật, không nháy đen (Zero dark-flash).
- Chuyển đổi bối cảnh (Background Switcher) sử dụng hiệu ứng fade-in/fade-out êm ái giữa các môi trường.

### 3. Hệ thống Âm thanh (Audio System)
- Tích hợp ứng dụng thu nhỏ `lofi_player.exe`.
- Phát nhạc Lofi thư giãn liên tục (Looping Lofi Chill Track).
- Hiệu ứng animation thanh âm lượng (Visualizer bars) phản hồi khi nhạc đang phát.

## 🚀 Công nghệ sử dụng

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Assets:** Ảnh và video AI-generated Pixel Art chất lượng cao.
- **Font:** Font chữ Pixel đặc tả (`font-pixel`).

## 🛠 Cài đặt & Chạy cục bộ

```bash
# Cài đặt thư viện
npm install

# Chạy development server
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt để trải nghiệm không gian học tập.
