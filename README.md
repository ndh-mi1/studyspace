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

## 🌟 Giai Đoạn 2 (Phase 2) - Hoàn Thành (Fullstack & Cloud Sync)

Dự án đã nâng cấp thành công từ mô hình Local-first sang Fullstack với các tính năng:

### 1. Quản lý Tài Khoản & Bảo Mật (Auth)
- Tích hợp **Supabase Auth** (Email/Password) bảo mật cao.
- **Middleware Protection**: Bảo vệ các route nhạy cảm (`/space`, `/setup`, `/profile`), ngăn chặn truy cập trái phép và tự động điều hướng người dùng.

### 2. Dữ liệu Đám mây (Database & Cloud Sync)
- Triển khai **PostgreSQL Database** với kiến trúc 4 bảng: `profiles`, `user_data`, `custom_methods`, `focus_logs`.
- **Row Level Security (RLS)**: Dữ liệu được bảo mật tuyệt đối, mỗi người dùng chỉ có quyền truy cập dữ liệu của chính mình.
- **Debounce Cloud Sync**: Cơ chế đồng bộ thông minh (Cloud-over-Local Hydration). Mọi thay đổi về Ghi chú, Checklist, hay Phương pháp tự tạo đều được tự động lưu lên đám mây sau 2 giây ngừng tương tác.

### 3. Bảng Điều Khiển & Thống Kê (Dashboard)
- Xây dựng trang `/profile` hoàn toàn mới đồng nhất với thiết kế retro pixel-art.
- Thống kê thời gian tập trung (Heatmap) của 7 ngày gần nhất dựa trên lịch sử lưu trữ thực tế (`focus_logs`).

### 4. Cá Nhân Hóa (Custom Uploads)
- **Supabase Storage**: Cho phép người dùng tự tải lên hình nền (Ảnh/Video MP4) cá nhân (giới hạn 15MB/file, tối đa 3 file).
- Tối ưu hóa UI/UX: Hiển thị thông báo Toast pixel-art inline thay cho `alert()`, hỗ trợ phím điều hướng (`focus-visible`), và sửa lỗi phát nhạc Lofi ngẫu nhiên vị trí nhưng vẫn giữ loop chuẩn.

## 🚀 Công nghệ sử dụng

- **Frontend Framework:** [Next.js 16](https://nextjs.org/) (App Router)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand) (Local persistence + Cloud Hydration)
- **Backend & Database:** [Supabase](https://supabase.com/) (PostgreSQL, Auth, Storage)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Assets:** Ảnh và video AI-generated Pixel Art chất lượng cao.

## 🛠 Cài đặt & Chạy cục bộ

```bash
# Cài đặt thư viện
npm install

# Thiết lập biến môi trường (Lấy từ Supabase Dashboard)
# Tạo file .env.local và thêm:
# NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Chạy development server
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt để trải nghiệm không gian học tập.
