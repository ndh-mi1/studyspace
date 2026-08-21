# Workflow — Session start (đầu phiên)

Dùng khi user nhờ làm epic roadmap (`U*`, `F*`, `T*`) hoặc “tiếp tục plan”.

## Bước bắt buộc

1. Đọc `AGENTS.md` (stack + cấm Skip).
2. Đọc epic trong `.agents/plans/ux-features-roadmap.md` (mục tiêu, file, AC, rủi ro).
3. Đọc 1–2 mục mới nhất trong `.agents/plans/SESSION_LOG.md` và `.agents/plans/PLAN_CHANGELOG.md` (tránh làm lại / biết plan đã lệch).
4. Xác nhận với user (1 câu) nếu còn mơ hồ: epic ID, có commit/push không.
5. Cập nhật bảng **Nhật ký tiến độ** trong roadmap: epic → `in_progress`.

## Không làm ở đầu phiên

- Không viết lại toàn bộ roadmap.
- Không bắt đầu epic khác ngoài phạm vi đã chọn (trừ blocker T1/T3 thật sự).
- Không mở rộng scope “tiện tay” mà không chạy [plan-sync.md](./plan-sync.md).

## Output đầu phiên (ngắn, tiếng Việt)

```text
Epic: <ID> — <tên>
AC sẽ đạt: …
File dự kiến: …
Blocker / phụ thuộc: …
```
