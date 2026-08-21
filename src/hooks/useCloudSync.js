'use client'

import { useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import { createClient } from '../lib/supabase/client'
import { ensureProfileRow } from '../lib/profileSync'

export function useCloudSync() {
  const supabase = createClient()
  const isHydrated = useRef(false)
  const syncTimeout = useRef(null)
  const isPendingSync = useRef(false)
  const sessionRef = useRef(null)

  useBeforeUnloadSync(isPendingSync, sessionRef)

  useEffect(() => {
    let unsubscribe

    // Lấy session hiện tại để dùng cho fetch keepalive
    supabase.auth.getSession().then(({ data }) => {
      sessionRef.current = data.session;
    });

    async function initSync() {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        isHydrated.current = true
        return // Không đăng nhập thì bỏ qua, dùng local storage thuần túy
      }

      // Đồng bộ profile công khai (xếp hạng / kết bạn)
      ensureProfileRow(user).catch(() => {})

      try {
        // 1. HYDRATION: Lấy dữ liệu từ Cloud đè xuống Local (ưu tiên Cloud khi đăng nhập)
        
        // A. Lấy Notes & Checklist
        const { data: userData } = await supabase
          .from('user_data')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle()

        if (userData) {
          const cloudNoteTime = userData.notes_updated_at ? new Date(userData.notes_updated_at).getTime() : 0;
          const localNoteTime = useStore.getState().noteUpdatedAt || 0;
          const localChecklist = useStore.getState().checklistItems || [];
          
          let finalNotes = useStore.getState().noteContent;
          let finalNoteTime = localNoteTime;
          
          if (cloudNoteTime > localNoteTime) {
            finalNotes = userData.notes || '';
            finalNoteTime = cloudNoteTime;
          }

          const cloudChecklist = userData.checklist || [];
          const mergedMap = new Map();
          localChecklist.forEach(i => mergedMap.set(i.id, i));
          
          cloudChecklist.forEach(cItem => {
            const lItem = mergedMap.get(cItem.id);
            if (!lItem || (cItem.updated_at || 0) > (lItem.updated_at || 0)) {
              mergedMap.set(cItem.id, cItem);
            }
          });
          const finalChecklist = Array.from(mergedMap.values());

          useStore.setState({
            noteContent: finalNotes,
            noteUpdatedAt: finalNoteTime,
            checklistItems: finalChecklist,
            customBackgrounds: userData.custom_backgrounds || [],
            customMusicTracks: userData.custom_music || [],
            ...(userData.daily_goal
              ? { dailyPomodoroGoal: userData.daily_goal }
              : {}),
            ...(Array.isArray(userData.playlists)
              ? { playlists: userData.playlists }
              : {}),
          })
        }

        // B. Lấy Custom Methods
        const { data: customMethods } = await supabase
          .from('custom_methods')
          .select('*')
          .eq('user_id', user.id)

        if (customMethods && customMethods.length > 0) {
          // Ánh xạ các cột trong DB thành properties của Store
          const mappedMethods = customMethods.map(m => ({
            id: m.id,
            name: m.name,
            workMinutes: m.focus_time,
            breakMinutes: m.short_break,
            longBreakMinutes: m.long_break,
            rounds: m.sessions,
            type: 'timer',
            icon: '⚙️'
          }))
          useStore.setState({ customMethods: mappedMethods })
        }

        isHydrated.current = true

        // 4. LẮNG NGHE THAY ĐỔI TỪ LOCAL VÀ ĐỒNG BỘ LÊN CLOUD (DEBOUNCE)
        unsubscribe = useStore.subscribe((state, prevState) => {
          if (!isHydrated.current) return

          // C. Debounce Sync cho Notes, Checklist, Custom Backgrounds & Music
          const noteChanged = state.noteContent !== prevState.noteContent
          const checklistChanged = state.checklistItems !== prevState.checklistItems
          const bgChanged = state.customBackgrounds !== prevState.customBackgrounds
          const musicChanged = state.customMusicTracks !== prevState.customMusicTracks
          const goalChanged = state.dailyPomodoroGoal !== prevState.dailyPomodoroGoal
          const playlistsChanged = state.playlists !== prevState.playlists

          if (noteChanged || checklistChanged || bgChanged || musicChanged || goalChanged || playlistsChanged) {
            isPendingSync.current = true
            if (syncTimeout.current) clearTimeout(syncTimeout.current)
            
            syncTimeout.current = setTimeout(async () => {
              // Lấy dữ liệu mới nhất trên Cloud trước khi ghi đè để phát hiện xung đột
              const { data: latestData } = await supabase
                .from('user_data')
                .select('notes_updated_at')
                .eq('user_id', user.id)
                .maybeSingle()

              const cloudTime = latestData?.notes_updated_at ? new Date(latestData.notes_updated_at).getTime() : 0;
              const localTime = state.noteUpdatedAt || 0;

              if (cloudTime > localTime && noteChanged) {
                const proceed = window.confirm("CẢNH BÁO XUNG ĐỘT: Dữ liệu Ghi chú trên Cloud vừa được cập nhật từ thiết bị khác và mới hơn dữ liệu hiện tại của bạn!\n\nNhấn OK để GHI ĐÈ (xóa dữ liệu Cloud).\nNhấn CANCEL để hủy đồng bộ lần này.");
                if (!proceed) return;
              }

              // Tiến hành ghi đè lên Cloud
              await supabase.from('user_data').upsert({
                user_id: user.id,
                notes: state.noteContent,
                notes_updated_at: new Date(localTime || Date.now()).toISOString(),
                checklist: state.checklistItems,
                custom_backgrounds: state.customBackgrounds,
                custom_music: state.customMusicTracks,
                daily_goal: state.dailyPomodoroGoal,
                playlists: state.playlists,
              })

              isPendingSync.current = false
            }, 2000) // 2 giây sau khi ngừng thay đổi mới lưu
          }

          // D. Sync ngay lập tức cho Custom Methods (vì rất ít khi thay đổi)
          const customMethodsChanged = state.customMethods !== prevState.customMethods
          if (customMethodsChanged) {
            syncCustomMethods(state.customMethods, prevState.customMethods, user.id, supabase)
          }
        })
      } catch (err) {
        console.error("Lỗi đồng bộ dữ liệu:", err)
      }
    }

    initSync()

    return () => {
      if (unsubscribe) unsubscribe()
      if (syncTimeout.current) clearTimeout(syncTimeout.current)
    }
  }, [])
}

// Hàm hỗ trợ đồng bộ mảng customMethods lên database
async function syncCustomMethods(current, previous, userId, supabase) {
  // Tìm các phương pháp vừa bị xóa
  const currentIds = new Set(current.map(m => m.id))
  const removed = previous.filter(m => !currentIds.has(m.id))
  
  // Xóa trên database
  for (const m of removed) {
    await supabase.from('custom_methods').delete().eq('id', m.id).eq('user_id', userId)
  }

  // Tìm các phương pháp mới thêm (hoặc cập nhật)
  const prevIds = new Set(previous.map(m => m.id))
  const added = current.filter(m => !prevIds.has(m.id))
  
  // Thêm vào database
  for (const m of added) {
    await supabase.from('custom_methods').upsert({
      id: m.id,
      user_id: userId,
      name: m.name,
      focus_time: m.workMinutes,
      short_break: m.breakMinutes,
      long_break: m.longBreakMinutes,
      sessions: m.rounds
    })
  }
}

// Lắng nghe sự kiện trước khi đóng tab để đẩy dữ liệu còn kẹt
export function useBeforeUnloadSync(isPendingSync, sessionRef) {
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isPendingSync.current && sessionRef.current) {
        const state = useStore.getState();
        const payload = {
          user_id: sessionRef.current.user.id,
          notes: state.noteContent,
          notes_updated_at: new Date(state.noteUpdatedAt || Date.now()).toISOString(),
          checklist: state.checklistItems,
          custom_backgrounds: state.customBackgrounds,
          custom_music: state.customMusicTracks,
        };

        const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/user_data?on_conflict=user_id`;
        
        // Sử dụng fetch keepalive thay vì sendBeacon để có thể gửi header Authorization
        fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${sessionRef.current.access_token}`,
            'Prefer': 'resolution=merge-duplicates'
          },
          body: JSON.stringify(payload),
          keepalive: true
        }).catch(err => console.error("Lỗi khi fetch keepalive", err));
        
        // Cảnh báo phụ (trình duyệt có thể hiện hoặc không)
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);
}
