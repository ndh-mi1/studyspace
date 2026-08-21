# Workflow — Plan sync (khi lệch plan gốc)

Dùng khi trong lúc làm task nhỏ, thực tế **khác** nội dung trong `.agents/plans/ux-features-roadmap.md`:

- Thêm/bớt file hoặc bảng DB  
- Đổi AC / UX / thứ tự sprint  
- Tách hoặc gộp epic  
- Phát hiện plan gốc sai so với codebase  
- Cắt scope vì hết thời gian / blocker

## Quy tắc

1. **Code là sự thật, plan phải theo** — không để roadmap nói một đằng, repo một nẻo.
2. Sửa plan **cùng phiên** với thay đổi (không để “lần sau”).
3. Mọi lệch đáng kể → 1 entry trong `.agents/plans/PLAN_CHANGELOG.md` (template `../templates/plan-change.md`).
4. Cập nhật luôn section epic trong `ux-features-roadmap.md` (mô tả, AC, file, phụ thuộc, bảng tiến độ).

## Phân loại lệch

| Loại | Ví dụ | Việc cần làm |
|------|--------|--------------|
| `scope-cut` | Bỏ medal top3 trong U4 | Sửa AC epic; changelog; lý do |
| `scope-add` | Thêm health check vào U1 | Cân nhắc tách epic mới hoặc cập nhật phạm vi; changelog |
| `reorder` | Làm F5 trước U2 | Sửa bảng sprint + ma trận phụ thuộc |
| `tech-pivot` | Đổi RPC thay vì aggregate client | Sửa section Data/File; migration path |
| `correction` | Plan ghi sai path file | Sửa roadmap; changelog `correction` |
| `defer` | Chưa làm empty state | AC → move “Phase 2” trong epic; không đánh `done` giả |

## Checklist agent

- [ ] Sửa `ux-features-roadmap.md` (nội dung epic + tiến độ).
- [ ] Append `PLAN_CHANGELOG.md`.
- [ ] Nếu ảnh hưởng epic khác → cập nhật **Ma trận phụ thuộc**.
- [ ] Nhắc user 1 câu: plan đã đổi gì / vì sao.
- [ ] Không xóa lịch sử changelog (chỉ append).

## Không làm

- Viết lại toàn bộ roadmap vì một lệch nhỏ.
- Im lặng ship khác AC rồi đánh `done`.
- Đổi plan để “khớp” code ẩu thay vì sửa code khi code sai nguyên tắc (Skip, lộ email, phá pixel).
