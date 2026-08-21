# Study Space — Plan chi tiết UX + Feature Roadmap

> Dành cho agent Cursor / contributor. Đọc kèm `AGENTS.md` và `.cursor/rules/*`.  
> Nguyên tắc: **retro pixel**, UI tiếng Việt, **không Skip timer**, không redesign sang glass/purple SaaS.  
> Mỗi epic có: mục tiêu, phạm vi, file chạm, DB (nếu có), AC (acceptance), rủi ro, thứ tự làm.
>
> **Vận hành phiên:** `.agents/workflows/` — đầu phiên → `session-start.md` · cuối phiên → `session-end-review.md` · lệch plan → `plan-sync.md`.  
> **Log:** `SESSION_LOG.md` · `PLAN_CHANGELOG.md`.

---

## 0. Nguyên tắc chung khi implement

1. Một PR / một epic nhỏ — tránh gom cả roadmap vào 1 commit.
2. Schema mới → file trong `supabase/migrations/` + nhắc user chạy SQL + `NOTIFY pgrst, 'reload schema'`.
3. State cloud → `useStore` + `useCloudSync` / bảng Supabase; không invent localStorage song song trừ khi offline-only tip.
4. Design: VT323, `.pixel-*`, mint/cream/charcoal; skill gợi ý: `.agents/skills/minimalist-ui` **không** thay brand, hoặc `redesign-existing-projects` khi polish UI.
5. Không reintroduce nút Skip. Ranking chỉ từ phiên hoàn thành / log hợp lệ.
6. Trả lời user bằng tiếng Việt; identifier code bằng tiếng Anh.

### Thứ tự sprint đề xuất

| Sprint | Epic IDs | Mục tiêu |
|--------|----------|----------|
| **S0** | T1, T2, T3 | Ổn định nền (migration, stopwatch log, RLS) |
| **S1** | U1–U5 | Làm đẹp / UX ít rủi ro |
| **S2** | F1, F2, F5 | Gamification + mục tiêu ngày |
| **S3** | F3, F4, F6 | Social presence + playlist + share |
| **S4** | F7, T4 | Mobile + PWA |

---

## S0 — Kỹ thuật / chất lượng (làm trước hoặc song song S1)

### T1 — Migration health check trên Profile

**Mục tiêu:** User biết ngay DB/schema chưa sẵn sàng thay vì toast chung chung.

**Phạm vi:**
- Component nhỏ `SchemaHealthBanner` hoặc mở rộng block lỗi trên `FriendsPanel` / `LeaderboardPanel`.
- Probe: `from('friendships').select('id').limit(1)` + `from('profiles').select('friend_code').limit(1)` + optional `user_data.custom_music`.
- Map code: `PGRST205` → “chạy SQL + reload schema”; RLS → message khác.

**File:**
- `src/components/Social/FriendsPanel.jsx` (đã có loadError — mở rộng)
- `src/components/Social/LeaderboardPanel.jsx`
- `src/app/profile/page.js`
- `src/lib/supabaseHealth.js` (mới, optional)

**DB:** Không. Document: `supabase/migrations/20260321_*.sql` phải đã chạy.

**AC:**
- [ ] Profile hiện mã lỗi thật + link/tên file migration cần chạy.
- [ ] Không spam toast mỗi re-render (`useRef` once / `useCallback` ổn định).

**Rủi ro:** False positive khi offline — phân biệt network vs PGRST.

---

### T2 — Deep Work (stopwatch) ghi focus có chủ đích

**Mục tiêu:** Stopwatch đóng góp leaderboard khi user **chủ động dừng** phiên có ý nghĩa.

**Phạm vi:**
- Trong `useTimer`: khi `type === 'stopwatch'` và user bấm pause/reset sau khi đã chạy ≥ N phút (đề xuất **5 phút**), hỏi confirm hoặc auto-log một lần.
- Insert `focus_logs` với `duration_minutes = floor(elapsed/60)`.
- Không log mỗi tick; không log khi reset ngay sau start (&lt; ngưỡng).

**File:**
- `src/hooks/useTimer.js`
- Có thể thêm UI confirm trên `TimerControls` / space page

**DB:** Dùng `focus_logs` hiện có. Đảm bảo trigger `profiles.total_focus_minutes` vẫn chạy.

**AC:**
- [ ] Stopwatch ≥ 5 phút + pause/finish → 1 row `focus_logs`.
- [ ] &lt; 5 phút → không log (hoặc toast “quá ngắn”).
- [ ] Không double-insert khi spam pause.

**Rủi ro:** User pause tạm rồi resume — chỉ log khi reset hoặc “Kết thúc phiên” (nút mới rõ ràng hơn pause). **Khuyến nghị:** thêm nút `Kết thúc` chỉ cho stopwatch thay vì hijack pause.

---

### T3 — RLS audit (profiles privacy)

**Mục tiêu:** Leaderboard/friends không lộ email; chỉ field công khai.

**Phạm vi:**
- SQL: policy SELECT trên `profiles` chỉ expose cột cần thiết **hoặc** view `public_profiles` (`id, username, avatar_url, friend_code, total_focus_minutes, current_streak, …`).
- App chỉ `.select()` cột public; không bao giờ query email từ `profiles`.
- Email chỉ từ `auth.getUser()` phía client của chính user.

**File:**
- `supabase/migrations/YYYYMMDD_profiles_public_view.sql`
- `FriendsPanel`, `LeaderboardPanel`, `profileSync.js`

**AC:**
- [ ] Không có email trong response leaderboard/friends.
- [ ] User vẫn sửa được username/avatar của mình.

**Rủi ro:** Breaking change nếu client select `*`. Grep và siết select list.

---

### T4 — PWA / Add to Home Screen (Sprint 4)

**Mục tiêu:** Cài như app học tập trên mobile.

**Phạm vi:**
- `manifest.webmanifest` + icons 192/512 (pixel logo).
- `metadata` Next / `apple-mobile-web-app-capable`.
- Optional: service worker cache shell tĩnh (cẩn thận với auth cookies — chỉ cache static assets).

**File:**
- `public/manifest.webmanifest`, `public/icons/*`
- `src/app/layout.js`

**AC:**
- [ ] Chrome Android hiện “Add to Home Screen”.
- [ ] Icon + tên “Study Space”.
- [ ] Không làm hỏng auth session.

---

## S1 — Làm đẹp / UX (ưu tiên cao, ít rủi ro)

### U1 — Onboarding tip nhẹ sau login

**Mục tiêu:** 1–2 tip pixel, **không** modal dài che `/space`.

**Nội dung tip (cố định):**
1. “Nhấn **H** để ẩn/hiện thanh công cụ.”
2. “Hoàn thành Pomodoro để leo bảng xếp hạng — không có Skip.”

**UX:**
- Toast/panel nhỏ góc dưới hoặc trên timer, style `.pixel-panel-dark`, nút `Đã hiểu` / `Tiếp`.
- Hiện **một lần** sau lần đầu vào `/space` (flag `localStorage` key `studyspace-onboarding-v1` hoặc Zustand persist `hasSeenSpaceTips`).
- Không chặn tương tác toàn màn (pointer-events chỉ trên card tip).

**File:**
- `src/components/UI/SpaceTips.jsx` (mới)
- `src/app/space/page.js`
- `src/store/useStore.js` (optional persist flag)

**AC:**
- [ ] User mới thấy ≤2 tip; dismiss → không hiện lại.
- [ ] Không modal fullscreen; không &gt; 2 câu/tip.
- [ ] Tiếng Việt, font pixel.

**Không làm:** tour nhiều bước, video, checklist 10 mục.

---

### U2 — Micro-motion có chủ đích

**Mục tiêu:** Cảm giác “OS sống” — không noise, không glow tím.

**Hạng mục:**
| Chỗ | Motion |
|-----|--------|
| `.pixel-window-titlebar` | Hover nhẹ / active press 1px (đã có pattern button) |
| Music playing icon toolbar | `animate-pulse` hoặc equalizer 3 bar CSS (đã pulse — tinh chỉnh) |
| Pomodoro progress bar | Transition width `linear` theo tick thật; tránh jump 1s thô |
| Tip / toast | `animate-slide-up` / `fade-up` sẵn có |

**File:**
- `src/app/globals.css` (keyframes nếu cần)
- `src/components/Timer/TimerDisplay.jsx`
- `src/components/UI/Toolbar.jsx`
- Window titlebars: Notes, Sound, Method popups

**AC:**
- [ ] Progress bar mượt theo `time` (CSS transition ≤ 250ms hoặc sync với interval).
- [ ] Không thêm `box-shadow` neon tím / gradient purple.
- [ ] Motion tắt được nếu sau này có `prefers-reduced-motion` (nên tôn trọng).

---

### U3 — Sound design đồng bộ

**Mục tiêu:** Feedback rõ khi start/pause và khi xong round.

**Hạng mục:**
- **Tick** ngắn khi `toggleTimer` start & pause (volume thấp ~0.2–0.3).
- **Level-up / round complete:** SFX riêng khi chuyển work→break (ngoài SFX phase end hiện tại — có thể reuse hoặc file mới trong `/public/sounds/ui/`).
- Tôn trọng: nếu user mute music ≠ mute UI SFX (hoặc một toggle `uiSoundEnabled` trong store).

**File:**
- `src/hooks/useTimer.js` hoặc `src/lib/uiSounds.js`
- `public/sounds/ui/tick.mp3`, `round-clear.mp3` (hoặc Mixkit URL tạm như hiện tại)
- `src/store/useStore.js` — `uiSoundEnabled`

**AC:**
- [ ] Start/pause có tick; không spam khi hold.
- [ ] Xong round work có SFX khác/tăng cường.
- [ ] Lỗi load audio không crash timer.

**Không làm:** nhạc nền tự đổi theo phase (phạm vi khác).

---

### U4 — Profile / leaderboard visual

**Mục tiêu:** Rank rõ, avatar pixel, heatmap 7 ngày kiểu lịch retro.

**Hạng mục:**
1. **Top 3 medal** trên `LeaderboardPanel`: vàng / bạc / đồng (border hoặc icon pixel, không emoji lạm dụng nếu có asset).
2. **Avatar** đã có — đảm bảo `image-rendering: pixelated` class thống nhất.
3. **Heatmap 7 ngày:** lưới 7 ô từ `focus_logs` (đã fetch trên profile) — intensity theo tổng phút/ngày (0 / low / mid / high mint).

**File:**
- `src/components/Social/LeaderboardPanel.jsx`
- `src/components/Social/FocusHeatmap.jsx` (mới)
- `src/app/profile/page.js`
- `src/app/globals.css` — `.pixelated`

**AC:**
- [ ] Top 1–3 khác biệt visual rõ trên cả tab Bạn bè & Thế giới.
- [ ] Heatmap 7 ô, tooltip hoặc label ngày + phút.
- [ ] Empty heatmap khi không có log.

---

### U5 — Empty states dễ thương

**Mục tiêu:** Bạn trống / chưa có nhạc custom không nhìn “lỗi”.

**Chỗ:**
- `FriendsPanel` — danh sách bạn trống
- `Toolbar` music — không có custom tracks (copy thân thiện; illustration nhỏ từ `/avatars` hoặc `/public` pixel sẵn có)
- Leaderboard friends khi chỉ có mình

**Pattern:** border dashed + 1 câu + CTA (“Sao chép mã bạn bè” / “+ UP nhạc”).

**File:**
- `FriendsPanel.jsx`, `Toolbar.jsx`, `LeaderboardPanel.jsx`
- Optional: `src/components/UI/EmptyPixel.jsx`

**AC:**
- [ ] Mỗi empty state có CTA hành động được.
- [ ] Không chỉ chữ xám “No data”.

---

## S2 — Gamification + mục tiêu

### F1 — Xếp hạng tuần / tháng

**Mục tiêu:** Tab kỳ hạn công bằng hơn lifetime.

**UX:**
- `LeaderboardPanel`: thêm period `week | month | all`.
- Default đề xuất: **week**.

**Data:**
- Option A (nhanh): client aggregate `focus_logs` trong khoảng (nặng nếu global).
- Option B (đúng scale): RPC SQL `leaderboard_period(p_start, p_end, p_limit)` sum(`duration_minutes`) group by `user_id`, join public profile fields.
- Friends: filter user_id ∈ friend set ∪ self.

**File:**
- `LeaderboardPanel.jsx`
- `supabase/migrations/YYYYMMDD_leaderboard_rpc.sql`

**AC:**
- [ ] Đổi tab Tuần/Tháng/Tất cả cập nhật hạng.
- [ ] Điểm = tổng phút log trong kỳ, không chỉ `profiles.total_focus_minutes` khi period ≠ all.
- [ ] RLS: chỉ đọc tổng hợp, không lộ email.

**Rủi ro:** Performance global — bắt buộc LIMIT + index `(completed_at, user_id)` trên `focus_logs`.

---

### F2 — Streak & badge

**Mục tiêu:** Chuỗi ngày có ≥1 phiên hoàn thành; badge trên profile.

**Logic streak:**
- Ngày có `sum(focus_logs.duration_minutes) > 0` (timezone: **Asia/Ho_Chi_Minh** hoặc user local — chọn 1 và document).
- `current_streak` / `best_streak` tính lúc ghi log hoặc nightly job; đơn giản: tính client từ 90 ngày logs gần nhất + cache lên `profiles`.

**Badges (ví dụ v1):**
| id | Điều kiện |
|----|-----------|
| `first_focus` | 1 log đầu |
| `streak_3` | streak ≥ 3 |
| `streak_7` | streak ≥ 7 |
| `hours_10` | total ≥ 600 phút |
| `social_1` | ≥1 bạn accepted |

**DB:**
```text
profiles.current_streak int
profiles.best_streak int
profiles.badges jsonb default []
-- hoặc bảng user_badges(user_id, badge_id, earned_at)
```

**File:**
- `src/lib/streaks.js`, migration SQL
- `profile/page.js` — hiển thị streak + hàng badge
- `useTimer.js` — sau insert log, refresh streak (RPC hoặc client)

**AC:**
- [ ] Streak đúng khi học liên tiếp theo ngày local đã chọn.
- [ ] Badge hiện trên profile; không phá pixel layout.

---

### F5 — Mục tiêu ngày

**Mục tiêu:** “Hôm nay 4 Pomodoro” + progress trên timer widget.

**Phạm vi:**
- Store: `dailyPomodoroGoal` (default 4), đếm số work phase hoàn thành **hôm nay** (từ logs hoặc counter local + sync).
- `TimerDisplay`: `2/4 POMODORO` + bar nhỏ.
- Cho sửa goal trên profile hoặc method selector (đơn giản: profile).

**File:**
- `useStore.js`, `TimerDisplay.jsx`, `profile/page.js` hoặc `Toolbar`
- Sync optional: cột `user_data.daily_goal`

**AC:**
- [ ] Mỗi work phase complete +1 đếm trong ngày.
- [ ] Reset đếm theo `todayKey`.
- [ ] Stopwatch không tính là 1 pomodoro trừ khi product quyết định khác (mặc định: **không**).

---

## S3 — Social / nhạc / share

### F3 — Phòng học chung (async presence)

**Mục tiêu:** Thấy bạn online / đang focus — **không voice**.

**Cách:**
- Supabase Realtime Presence channel `presence:friends:{userId}` hoặc channel chung `presence:lobby` filter theo friend ids.
- State: `{ user_id, username, avatar_url, status: 'idle'|'focus', method_name?, updated_at }`.
- Khi `useTimer` `isRunning && mode==='work'` → status `focus`.
- UI: strip nhỏ trên `/space` hoặc section “Bạn đang học” trên profile.

**File:**
- `src/hooks/useFriendsPresence.js`
- `src/components/Social/FriendsPresence.jsx`
- `space/page.js` / `profile/page.js`

**AC:**
- [ ] Bạn bè accepted thấy status gần realtime (&lt; 5s).
- [ ] Offline sau disconnect / timeout.
- [ ] Không hiện người lạ.

**Rủi ro:** Realtime quota; chỉ subscribe khi có ≥1 bạn. RLS/channel auth theo Supabase docs.

---

### F4 — Playlist nhạc

**Mục tiêu:** Nhóm track (default + custom); shuffle không lặp liền.

**Model store:**
```js
playlists: [{ id, name, trackIds: [] }]
activePlaylistId
shuffle: true
```

**Playback:**
- Khi `ended` (bỏ `loop` trên single track khi playlist mode): chọn bài tiếp theo; shuffle tránh `lastId`.
- UI trong `music_player.exe`: tab Bài hát / Playlist; tạo playlist từ custom + built-in.

**File:**
- `Toolbar.jsx`, `useStore.js`, `useCloudSync` → `user_data.playlists`
- Migration: cột `playlists jsonb`

**AC:**
- [ ] Shuffle 3+ bài không phát trùng liên tiếp.
- [ ] Xóa track khỏi playlist không xóa file Storage trừ khi xóa hẳn custom track.

---

### F6 — Export / chia sẻ card tuần

**Mục tiêu:** Card pixel “X phút tuần này” để share.

**Cách:**
- Client canvas/`html-to-image` hoặc route `/share/week` render card + `next/og` ImageResponse (ưu tiên OG nếu Next 16 docs cho phép).
- Nút trên profile: “Sao chép ảnh” / “Chia sẻ” (Web Share API khi có).

**File:**
- `src/app/share/week/page.js` hoặc `src/app/api/og/week/route.js`
- `profile/page.js` CTA

**AC:**
- [ ] Card có brand Study Space, username, phút tuần, streak (nếu có).
- [ ] Không lộ email.

**Rủi ro:** Font VT323 trên OG — embed font file.

---

## S4 — Mobile polish (+ T4 PWA)

### F7 — Mobile polish

**Mục tiêu:** Dùng một tay trên điện thoại.

**Hạng mục:**
- Toolbar: `pb-safe` / `env(safe-area-inset-bottom)`; nút ≥ 44px chạm.
- Timer: vị trí mặc định cao hơn trên mobile; không bị toolbar che controls.
- Popups music/bg: max-height + scroll; mở upward không cắt mép.
- Tránh hover-only (`group-hover` → luôn hiện control cần thiết trên touch).

**File:**
- `Toolbar.jsx`, `space/page.js`, `globals.css`, `TimerControls.jsx`

**AC:**
- [ ] iPhone notch/home indicator không che toolbar.
- [ ] Start/Pause bấm được bằng ngón cái khi timer không minimized.
- [ ] Profile scroll mượt, không overflow ngang.

---

## Ma trận phụ thuộc

```text
T1 (health) ─────────────────────► F1, F2, F3 (ổn schema trước)
T2 (stopwatch log) ──────────────► F1, F2, F5 (số liệu đúng)
T3 (RLS/view) ───────────────────► F1, F3, F6
U1–U5 ───────────────────────────► độc lập, làm sớm
F5 (daily goal) ─────────────────► U2 progress (reuse bar style)
F2 streak ───────────────────────► F6 share card
F4 playlist ─────────────────────► sau U5 empty music
F7 + T4 ─────────────────────────► cuối, ít phụ thuộc data
```

---

## Definition of Done (mọi epic)

- [ ] UI tiếng Việt, đúng pixel system.
- [ ] Không Skip timer.
- [ ] Migration (nếu có) đã thêm file + ghi chú chạy SQL + reload schema.
- [ ] Không commit `.env*`.
- [ ] Smoke: `/space` timer, `/profile` friends/leaderboard, music play.
- [ ] Cập nhật ngắn `AGENTS.md` nếu thêm bảng/cột quan trọng.

---

## Backlog rõ ràng — OUT OF SCOPE

- Voice/video chat phòng học.
- Feed social / comment.
- AI coach / chatbot.
- Redesign non-pixel (Inter-only, purple gradient, glassmorphism).
- Bật lại Skip để “tiện” ranking.

---

## Checklist nhanh cho agent khi bắt đầu 1 epic

1. Đọc epic này + `AGENTS.md` + rule `.cursor/rules` khớp (pixel / supabase / timer).
2. Liệt kê file sẽ sửa; không đụng ngoài phạm vi.
3. Nếu cần SQL → viết migration trước, AC phụ thuộc schema.
4. Implement → smoke thủ công các AC.
5. Commit message conventional: `feat(ux): …` / `feat(social): …` / `fix(db): …`.

---

## Nhật ký tiến độ (agent cập nhật khi xong)

| ID | Trạng thái | Commit / ghi chú |
|----|------------|------------------|
| T1 | done | SchemaHealthBanner |
| T2 | done | Stopwatch Kết thúc ≥5p |
| T3 | done | public_profiles view + fetchPublicProfiles |
| T4 | done | `bc2e537` — PWA manifest + icons |
| U1 | done | Sprint 1 — SpaceTips |
| U2 | done | Sprint 1 — progress/eq/titlebar |
| U3 | done | Sprint 1 — uiSounds WebAudio |
| U4 | done | Sprint 1 — medals + FocusHeatmap |
| U5 | done | Sprint 1 — EmptyPixel CTAs |
| F1 | done | Sprint 2 — week/month/all |
| F2 | done | Sprint 2 — streak & badges (+ rarity icon glow `bc2e537`) |
| F3 | done | `9dea681` — presence |
| F4 | done | `9dea681` — playlists |
| F5 | done | Sprint 2 — daily pomodoro goal |
| F6 | done | `9dea681` + polish `bc2e537` |
| F7 | done | `bc2e537` — mobile safe-area / touch |
