# Workflow — Session end review (cuối phiên)

Dùng **mỗi khi kết thúc** phiên code liên quan roadmap (user nói xong / commit / push / hết context).  
Mục tiêu: đánh giá task đã làm, để lại dấu vết cho phiên sau.

## Bước bắt buộc

1. Đối chiếu **AC của epic** trong `ux-features-roadmap.md` với những gì đã ship trong phiên.
2. Điền một mục mới vào `.agents/plans/SESSION_LOG.md` theo template  
   `.agents/templates/session-review.md` (copy khối → paste cuối file log).
3. Cập nhật bảng **Nhật ký tiến độ** trong roadmap:
   - AC đủ → `done` + ghi commit hash nếu có
   - Làm dở → `in_progress` + ghi “còn lại: …”
   - Hủy / không làm → `cancelled` + lý do
4. Nếu thực tế **khác plan** (thêm/bớt file, đổi AC, đổi thứ tự, bỏ migration…):  
   chạy ngay [plan-sync.md](./plan-sync.md) trước khi đóng phiên.
5. Liệt kê **nợ kỹ thuật / việc chưa làm** (≤5 dòng) cho phiên sau.
6. Trả lời user tóm tắt tiếng Việt: đã xong / chưa / cần SQL / cần push.

## Rubric đánh giá (điền trong SESSION_LOG)

| Tiêu chí | Gợi ý chấm |
|----------|------------|
| AC | `met` / `partial` / `missed` — liệt kê AC miss |
| Scope creep | Có đụng file/epic ngoài plan không? |
| Design | Còn pixel system? Có glow/purple/Skip không? |
| Data/SQL | Có migration? User đã được nhắc chạy + reload schema chưa? |
| Chất lượng | Có smoke `/space` `/profile` không? Lỗi biết mà chưa fix? |
| Docs | Đã sync roadmap / PLAN_CHANGELOG chưa? |

**Điểm phiên (optional):** `ship` | `almost` | `drift`  
- `ship` = AC met, plan sync ok  
- `almost` = partial AC, có nợ rõ  
- `drift` = lệch plan chưa ghi changelog → phải sửa trước khi kết

## Không được bỏ qua

- Phiên có commit nhưng không ghi SESSION_LOG.
- Đánh dấu `done` khi AC chưa đạt.
- Biết plan đã sai mà không chạy plan-sync.
