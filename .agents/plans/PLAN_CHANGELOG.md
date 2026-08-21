# Plan changelog — Study Space

Ghi nhận mỗi lần roadmap lệch so với bản gốc / bản trước. Append-only.  
Protocol: `.agents/workflows/plan-sync.md` · Template: `.agents/templates/plan-change.md`  
Plan nguồn: `ux-features-roadmap.md`

---

### Change: 2026-03-21 — Khởi tạo roadmap + agent ops

- **Loại:** `correction`
- **Epic ảnh hưởng:** (toàn bộ — tạo mới)
- **Plan cũ (tóm tắt):** Chưa có file plan trong repo
- **Plan mới (tóm tắt):** `ux-features-roadmap.md` S0–S4 + bộ workflow session/plan-sync
- **Lý do:** User yêu cầu plan chi tiết và file agent vận hành (đánh giá phiên, sync plan khi lệch)
- **File roadmap đã sửa:** tạo `ux-features-roadmap.md`; thêm workflows/templates/logs
- **Ảnh hưởng phụ thuộc:** Agent phải đọc workflows trước khi đóng phiên roadmap
- **Commit liên quan:** (điền sau khi commit)

---

### Change: 2026-03-21 — U3 SFX WebAudio thay file mp3

- **Loại:** `tech-pivot`
- **Epic ảnh hưởng:** U3
- **Plan cũ (tóm tắt):** `public/sounds/ui/tick.mp3` + Mixkit riêng
- **Plan mới (tóm tắt):** `src/lib/uiSounds.js` Web Audio square blips; vẫn giữ Mixkit phase-end nhẹ
- **Lý do:** Không cần asset nhị phân; ổn định offline; pixel-beep hợp aesthetic
- **File roadmap đã sửa:** Nhật ký tiến độ U3 done; SESSION_LOG
- **Ảnh hưởng phụ thuộc:** không
- **Commit liên quan:** (sau test)
