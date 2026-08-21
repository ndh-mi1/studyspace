'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '../../lib/supabase/client'
import { useStore } from '../../store/useStore'
import Link from 'next/link'
import Image from 'next/image'
import PixelSnow from '../../components/PixelSnow/PixelSnow'
import AvatarPicker from '../../components/UI/AvatarPicker'
import FriendsPanel from '../../components/Social/FriendsPanel'
import LeaderboardPanel from '../../components/Social/LeaderboardPanel'
import FocusHeatmap from '../../components/Social/FocusHeatmap'
import SchemaHealthBanner from '../../components/Social/SchemaHealthBanner'
import StreakBadgePanel from '../../components/Social/StreakBadgePanel'
import ShareWeekCard from '../../components/Social/ShareWeekCard'
import FriendsPresence from '../../components/Social/FriendsPresence'
import { ensureProfileRow } from '../../lib/profileSync'
import { refreshStreakAndBadges } from '../../lib/streaks'
import { useCloudSync } from '../../hooks/useCloudSync'
import { useFriendsPresence } from '../../hooks/useFriendsPresence'

export default function ProfilePage() {
  useCloudSync()
  const supabase = createClient()
  const { peers } = useFriendsPresence({ enabled: true, status: 'idle', methodName: '' })
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  const [isEditingUsername, setIsEditingUsername] = useState(false)
  const [newUsername, setNewUsername] = useState('')
  const [focusLogs, setFocusLogs] = useState([])
  const [totalFocus, setTotalFocus] = useState(0)
  const [friendCode, setFriendCode] = useState('')
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState(null)
  const [profileVersion, setProfileVersion] = useState(0)
  const [streakInfo, setStreakInfo] = useState({
    currentStreak: 0,
    bestStreak: 0,
    badges: [],
  })
  const friendsSectionRef = useRef(null)
  
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const scrollToFriends = useCallback(() => {
    friendsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])
  
  const customBackgrounds = useStore(state => state.customBackgrounds)
  const addCustomBackground = useStore(state => state.addCustomBackground)
  const deleteCustomBackground = useStore(state => state.deleteCustomBackground)
  const dailyPomodoroGoal = useStore(state => state.dailyPomodoroGoal)
  const setDailyPomodoroGoal = useStore(state => state.setDailyPomodoroGoal)
  const getTodayPomodoroCount = useStore(state => state.getTodayPomodoroCount)

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const profile = await ensureProfileRow(user)
        if (profile) {
          setTotalFocus(profile.total_focus_minutes || 0)
          setFriendCode(profile.friend_code || '')
        } else {
          const { data: p } = await supabase
            .from('profiles')
            .select('total_focus_minutes, friend_code')
            .eq('id', user.id)
            .maybeSingle()
          if (p) {
            setTotalFocus(p.total_focus_minutes || 0)
            setFriendCode(p.friend_code || '')
          }
        }

        const { count: friendCount } = await supabase
          .from('friendships')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'accepted')
          .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)

        const streak = await refreshStreakAndBadges(supabase, user.id, {
          friendCount: friendCount || 0,
        })
        if (streak) {
          setStreakInfo({
            currentStreak: streak.currentStreak || 0,
            bestStreak: streak.bestStreak || 0,
            badges: streak.badges || [],
          })
        }

        const ninetyDaysAgo = new Date()
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)
        
        const { data: logs } = await supabase
          .from('focus_logs')
          .select('duration_minutes, completed_at')
          .eq('user_id', user.id)
          .gte('completed_at', ninetyDaysAgo.toISOString())
          .order('completed_at', { ascending: true })
          
        if (logs) setFocusLogs(logs)
      }
      setLoading(false)
    }
    loadProfile()
  }, [])

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file || !user) return

    // Giới hạn 15MB
    if (file.size > 15 * 1024 * 1024) {
      showToast('FILE QU\u00c1 L\u1edaN! CH\u1eccN FILE D\u01af\u1edaI 15MB.', 'error')
      return
    }

    if (customBackgrounds.length >= 3) {
      showToast('T\u1ed0I \u0110A 3 BACKGROUND! H\u00c3Y X\u00d3A B\u1edaT C\u00c1I C\u0168.', 'error')
      return
    }

    setUploading(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `${user.id}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('backgrounds')
      .upload(filePath, file)

    if (uploadError) {
      showToast('L\u1ed6I UPLOAD: ' + uploadError.message, 'error')
      setUploading(false)
      return
    }

    // Lấy Public URL
    const { data: { publicUrl } } = supabase.storage
      .from('backgrounds')
      .getPublicUrl(filePath)

    const isVideo = file.type.startsWith('video/')
    
    addCustomBackground({
      id: `custom-${Date.now()}`,
      name: file.name,
      type: isVideo ? 'video' : 'image', // 'solid' actually acts as an image/color if URL is provided in BackgroundLayer
      url: publicUrl,
      thumbnail: publicUrl,
      filePath: filePath // Để sau này dễ xóa
    })

    setUploading(false)
    showToast('UPLOAD TH\u00c0NH C\u00d4NG!')
  }

  const handleDeleteBackground = async (bg) => {
    if (bg.filePath) {
      await supabase.storage.from('backgrounds').remove([bg.filePath])
    }
    deleteCustomBackground(bg.id)
  }

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) return
    setUploading(true)
    const { error } = await supabase.auth.updateUser({
      data: { username: newUsername.trim() }
    })
    if (!error) {
      await supabase.from('profiles').upsert({
        id: user.id,
        username: newUsername.trim(),
        avatar_url: user.user_metadata?.avatar_url || '/avatars/hust_boy.png',
        updated_at: new Date().toISOString(),
      })
    }
    setUploading(false)
    if (error) {
      showToast('LỖI KHI CẬP NHẬT TÊN', 'error')
    } else {
      showToast('ĐÃ CẬP NHẬT TÊN HIỂN THỊ!')
      setIsEditingUsername(false)
      setUser(prev => ({ 
        ...prev, 
        user_metadata: { ...prev.user_metadata, username: newUsername.trim() } 
      }))
    }
  }

  const avatarUrl = user?.user_metadata?.avatar_url || '/avatars/hust_boy.png'

  const handleAvatarSaved = (newUrl, updatedUser) => {
    setUser((prev) => ({
      ...(updatedUser || prev),
      user_metadata: {
        ...(updatedUser || prev)?.user_metadata,
        avatar_url: newUrl,
      },
    }))
    setProfileVersion((v) => v + 1)
    showToast('ĐÃ ĐỔI AVATAR — ĐỒNG BỘ XẾP HẠNG!')
  }

  if (loading) {
    return <div className="min-h-screen bg-gray-900 flex justify-center items-center font-pixel text-mint">ĐANG TẢI...</div>
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col justify-center items-center font-pixel text-white relative">
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <PixelSnow 
            color="#ffffff"
            flakeSize={0.006}
            minFlakeSize={1.0}
            pixelResolution={250}
            speed={0.5}
            density={0.15}
            direction={135}
            brightness={1}
            variant="square"
          />
        </div>
        <div className="z-10 text-center">
          <p className="mb-4">BẠN CHƯA ĐĂNG NHẬP.</p>
          <Link href="/login" className="pixel-btn pixel-btn-mint">ĐĂNG NHẬP NGAY</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 p-4 sm:p-8 font-pixel text-white selection:bg-mint selection:text-black animate-fade-in relative overflow-x-hidden overflow-y-auto pb-28 pb-safe">
      {/* SNOW BACKGROUND */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <PixelSnow 
          color="#ffffff"
          flakeSize={0.006}
          minFlakeSize={1.0}
          pixelResolution={250}
          speed={0.5}
          density={0.15}
          direction={135}
          brightness={1}
          variant="square"
        />
      </div>

      {/* HEADER */}
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-12 relative z-10">
        <h1 className="text-2xl sm:text-3xl text-mint tracking-widest drop-shadow-[0_0_10px_rgba(46,213,115,0.5)]">HỒ SƠ CỦA TÔI</h1>
        <Link href="/" className="pixel-btn-dark px-4 py-2 min-h-[44px] hover:text-mint flex items-center gap-2 text-[10px] sm:text-xs">
          <span>&larr;</span> QUAY LẠI
        </Link>
      </div>

      <SchemaHealthBanner />

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        
        {/* CARD PROFILE */}
        <div className="pixel-panel p-6 flex flex-col items-center bg-black/40 backdrop-blur-md">
          <div className="w-32 h-32 pixelated border-4 border-mint/50 relative mb-4">
            <Image key={avatarUrl} src={avatarUrl} alt="Avatar" fill className="object-cover" />
          </div>
          <button 
            onClick={() => setShowAvatarPicker(true)}
            className="pixel-btn-dark px-4 py-1 text-[10px] text-mint hover:text-white mb-4 transition-colors"
          >
            ĐỔI AVATAR
          </button>
          {isEditingUsername ? (
            <div className="flex flex-col gap-2 mb-6 w-full items-center animate-fade-down">
              <input 
                type="text" 
                value={newUsername} 
                onChange={(e) => setNewUsername(e.target.value)}
                className="pixel-input text-sm text-center !font-pixel w-full max-w-[180px]"
                placeholder="Tên hiển thị..."
                maxLength={20}
              />
              <div className="flex gap-2 mt-1">
                <button onClick={handleUpdateUsername} disabled={uploading} className="pixel-btn-dark px-3 py-1 text-[10px] text-mint">LƯU</button>
                <button onClick={() => setIsEditingUsername(false)} disabled={uploading} className="pixel-btn-dark px-3 py-1 text-[10px] text-red-400">HUỶ</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center mb-6">
              <h2 className="text-xl text-mint mb-1 flex items-center gap-2 group cursor-pointer transition-colors" onClick={() => {
                setNewUsername(user.user_metadata?.username || user.email?.split('@')[0])
                setIsEditingUsername(true)
              }}>
                {user.user_metadata?.username || user.email?.split('@')[0]}
                <span className="opacity-0 group-hover:opacity-100 text-[10px] text-gray-400">✎</span>
              </h2>
              <p className="text-[10px] text-gray-400">{user.email}</p>
            </div>
          )}
          
          <div className="w-full border-t border-outline/50 pt-4 space-y-4">
            <div>
              <p className="text-xs text-gray-400 mb-1">TỔNG TẬP TRUNG (TOÀN THỜI GIAN)</p>
              <p className="text-2xl text-mint">{totalFocus} PHÚT</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-2">MỤC TIÊU POMODORO / NGÀY</p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={dailyPomodoroGoal}
                  onChange={(e) => setDailyPomodoroGoal(e.target.value)}
                  className="pixel-input text-sm !font-pixel w-20 text-center"
                />
                <span className="text-[10px] text-mint font-pixel">
                  Hôm nay: {getTodayPomodoroCount()}/{dailyPomodoroGoal}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CỘT BÊN PHẢI (2 spans) */}
        <div className="md:col-span-2 space-y-8">
          
          {/* BACKGROUND UPLOADER */}
          <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg text-mint tracking-wider">HÌNH NỀN CỦA TÔI ({customBackgrounds.length}/3)</h3>
              <label className={`pixel-btn pixel-btn-mint px-4 py-2 text-[10px] cursor-pointer ${uploading || customBackgrounds.length >= 3 ? 'opacity-50 pointer-events-none' : ''}`}>
                {uploading ? 'ĐANG TẢI LÊN...' : '+ TẢI LÊN'}
                <input 
                  type="file" 
                  accept="image/jpeg,image/png,image/gif,video/mp4" 
                  className="hidden" 
                  onChange={handleFileUpload}
                  disabled={uploading || customBackgrounds.length >= 3}
                />
              </label>
            </div>
            <p className="text-[10px] text-gray-400 mb-4">* Tối đa 3 file. Hỗ trợ JPG/PNG/GIF/MP4 dưới 15MB.</p>
            
            {customBackgrounds.length === 0 ? (
              <div className="border border-dashed border-outline/50 p-8 text-center text-gray-500 text-xs">
                CHƯA CÓ HÌNH NỀN NÀO ĐƯỢC TẢI LÊN
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {customBackgrounds.map(bg => (
                  <div key={bg.id} className="relative group border border-outline p-1 bg-black/60">
                    {bg.type === 'video' ? (
                      <video src={bg.url} className="w-full h-24 object-cover" muted />
                    ) : (
                      <img src={bg.url} alt={bg.name} className="w-full h-24 object-cover" />
                    )}
                    <button 
                      onClick={() => handleDeleteBackground(bg)}
                      className="absolute top-2 right-2 bg-red-500/80 text-white w-6 h-6 flex justify-center items-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                    <p className="text-[8px] truncate mt-1 text-center text-gray-400">{bg.name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LỊCH SỬ TẬP TRUNG */}
          <div className="pixel-panel p-6 bg-black/40 backdrop-blur-md">
            <h3 className="text-lg text-mint tracking-wider mb-4">LỊCH SỬ 7 NGÀY GẦN NHẤT</h3>
            
            {focusLogs.length === 0 ? (
              <div className="text-center text-gray-500 text-xs py-8 border border-dashed border-outline/50">
                CHƯA CÓ DỮ LIỆU. HÃY BẮT ĐẦU POMODORO!
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {focusLogs.map((log, i) => (
                  <div key={i} className="flex justify-between items-center border-b border-outline/30 pb-2">
                    <span className="text-xs text-gray-300">
                      {new Date(log.completed_at).toLocaleDateString('vi-VN')} - {new Date(log.completed_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-xs text-mint">+{log.duration_minutes} phút</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <FocusHeatmap focusLogs={focusLogs} />

          <StreakBadgePanel
            currentStreak={streakInfo.currentStreak}
            bestStreak={streakInfo.bestStreak}
            badges={streakInfo.badges}
          />

          <ShareWeekCard
            username={user.user_metadata?.username || user.email?.split('@')[0]}
            avatarUrl={avatarUrl}
            streak={streakInfo.currentStreak}
            focusLogs={focusLogs}
          />

          <div className="pixel-panel p-4 bg-black/40 backdrop-blur-md">
            <h3 className="text-sm text-mint tracking-wider mb-3 font-pixel">BẠN ĐANG ONLINE</h3>
            <FriendsPresence peers={peers} />
          </div>

          <div ref={friendsSectionRef}>
            <FriendsPanel
              key={`friends-${profileVersion}`}
              userId={user.id}
              friendCode={friendCode}
              currentAvatar={avatarUrl}
              onToast={showToast}
            />
          </div>
          <LeaderboardPanel
            key={`lb-${profileVersion}`}
            userId={user.id}
            currentAvatar={avatarUrl}
            onGoFriends={scrollToFriends}
          />
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pixel-panel-dark px-6 py-3 border-2 ${toast.type === 'error' ? 'border-red-500 text-red-400' : 'border-mint text-mint'} animate-fade-up text-xs tracking-wider`}>
          {toast.message}
        </div>
      )}

      {/* AVATAR PICKER */}
      {showAvatarPicker && (
        <AvatarPicker
          forceOpen={true}
          onClose={() => setShowAvatarPicker(false)}
          onSaved={handleAvatarSaved}
        />
      )}
    </div>
  )
}
