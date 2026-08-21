'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import FullscreenToggle from './FullscreenToggle'
import BackgroundPicker from '../Background/BackgroundPicker'
import MethodSelector from '../Timer/MethodSelector'
import { sounds } from '../../data/sounds'
import { useStore } from '../../store/useStore'
import { createClient } from '../../lib/supabase/client'

export default function Toolbar({
  activeBackgroundId,
  onChangeBackground,
  activeMethod,
  onChangeMethod,
  isNotesOpen,
  onToggleNotes,
  bgVolume,
  onChangeVolume,
  isTimerVisible,
  onToggleTimer,
}) {
  const [isVisible, setIsVisible] = useState(true)
  const [isLockedHidden, setIsLockedHidden] = useState(false)
  const [showBgPicker, setShowBgPicker] = useState(false)
  const [showMethodSelector, setShowMethodSelector] = useState(false)
  const [showVolume, setShowVolume] = useState(false)
  const [showMusic, setShowMusic] = useState(false)

  // Music state from store
  const musicVolume = useStore(state => state.musicVolume)
  const setMusicVolume = useStore(state => state.setMusicVolume)
  const activeMusicId = useStore(state => state.activeMusicId)
  const setActiveMusicId = useStore(state => state.setActiveMusicId)
  const isMusicPlaying = useStore(state => state.isMusicPlaying)
  const setIsMusicPlaying = useStore(state => state.setIsMusicPlaying)
  const customMusicTracks = useStore(state => state.customMusicTracks)
  const addCustomMusicTrack = useStore(state => state.addCustomMusicTrack)
  const deleteCustomMusicTrack = useStore(state => state.deleteCustomMusicTrack)
  const playlists = useStore(state => state.playlists)
  const activePlaylistId = useStore(state => state.activePlaylistId)
  const setActivePlaylistId = useStore(state => state.setActivePlaylistId)
  const musicShuffle = useStore(state => state.musicShuffle)
  const setMusicShuffle = useStore(state => state.setMusicShuffle)
  const lastPlayedTrackId = useStore(state => state.lastPlayedTrackId)
  const setLastPlayedTrackId = useStore(state => state.setLastPlayedTrackId)
  const addPlaylist = useStore(state => state.addPlaylist)
  const deletePlaylist = useStore(state => state.deletePlaylist)
  const toggleTrackInPlaylist = useStore(state => state.toggleTrackInPlaylist)

  // Audio element
  const audioRef = useRef(null)
  const allMusicTracks = [...sounds, ...(customMusicTracks || [])]
  const activeMusicTrack = allMusicTracks.find(s => s.id === activeMusicId) || sounds[0]
  const activePlaylist = (playlists || []).find((p) => p.id === activePlaylistId) || null
  const playlistMode = !!activePlaylist && (activePlaylist.trackIds || []).length > 0
  const [musicTab, setMusicTab] = useState('tracks') // tracks | playlists
  const [newPlaylistName, setNewPlaylistName] = useState('')
  const supabase = createClient()
  
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [username, setUsername] = useState('')
  const [musicUploading, setMusicUploading] = useState(false)
  const [musicToast, setMusicToast] = useState(null)

  useEffect(() => {
    async function getUserData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.user_metadata?.avatar_url) {
        setAvatarUrl(user.user_metadata.avatar_url)
      }
      if (user?.user_metadata?.username) {
        setUsername(user.user_metadata.username)
      } else if (user?.email) {
        setUsername(user.email.split('@')[0])
      }
    }
    getUserData()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const showMusicToast = (message, type = 'success') => {
    setMusicToast({ message, type })
    setTimeout(() => setMusicToast(null), 2800)
  }

  const handleMusicUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      showMusicToast('CẦN ĐĂNG NHẬP ĐỂ TẢI NHẠC', 'error')
      return
    }

    if ((customMusicTracks || []).length >= 5) {
      showMusicToast('TỐI ĐA 5 BÀI NHẠC TÙY CHỈNH', 'error')
      return
    }

    if (file.size > 12 * 1024 * 1024) {
      showMusicToast('FILE QUÁ LỚN (TỐI ĐA 12MB)', 'error')
      return
    }

    const okType = /audio\/(mpeg|mp3|wav|ogg|x-m4a|mp4|aac)/i.test(file.type) ||
      /\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name)
    if (!okType) {
      showMusicToast('CHỈ HỖ TRỢ MP3/WAV/OGG/M4A', 'error')
      return
    }

    setMusicUploading(true)
    const ext = file.name.split('.').pop() || 'mp3'
    const filePath = `${user.id}/music/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('backgrounds')
      .upload(filePath, file)

    if (uploadError) {
      showMusicToast('LỖI UPLOAD: ' + uploadError.message, 'error')
      setMusicUploading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('backgrounds')
      .getPublicUrl(filePath)

    const track = {
      id: `custom-music-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Nhạc của tôi',
      icon: '🎵',
      url: publicUrl,
      filePath,
    }

    addCustomMusicTrack(track)
    setActiveMusicId(track.id)
    setIsMusicPlaying(true)
    setMusicUploading(false)
    showMusicToast('ĐÃ THÊM NHẠC NỀN!')
  }

  const handleDeleteMusic = async (track) => {
    if (track.filePath) {
      await supabase.storage.from('backgrounds').remove([track.filePath])
    }
    deleteCustomMusicTrack(track.id)
  }

  const playNextInPlaylist = () => {
    if (!activePlaylist) return
    const ids = (activePlaylist.trackIds || []).filter((id) =>
      allMusicTracks.some((t) => t.id === id)
    )
    if (ids.length === 0) return

    let nextId
    if (musicShuffle && ids.length > 1) {
      const pool = ids.filter((id) => id !== activeMusicId && id !== lastPlayedTrackId)
      const choices = pool.length > 0 ? pool : ids.filter((id) => id !== activeMusicId)
      const arr = choices.length > 0 ? choices : ids
      nextId = arr[Math.floor(Math.random() * arr.length)]
    } else {
      const idx = Math.max(0, ids.indexOf(activeMusicId))
      nextId = ids[(idx + 1) % ids.length]
    }
    setLastPlayedTrackId(activeMusicId)
    setActiveMusicId(nextId)
    setIsMusicPlaying(true)
  }

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(100, musicVolume)) / 100
    }
  }, [musicVolume])

  useEffect(() => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.play().catch(() => setIsMusicPlaying(false))
      } else {
        audioRef.current.pause()
      }
    }
  }, [isMusicPlaying, activeMusicId, setIsMusicPlaying])

  // Auto-hide toolbar
  useEffect(() => {
    let timeoutId
    const handleMouseMove = () => {
      if (isLockedHidden) return
      setIsVisible(true)
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        setIsVisible(false)
        setShowBgPicker(false)
        setShowMethodSelector(false)
        setShowVolume(false)
        setShowMusic(false)
      }, 4000)
    }

    const handleKeyDown = (e) => {
      if (
        e.key.toLowerCase() === 'h' &&
        e.target.tagName !== 'INPUT' &&
        e.target.tagName !== 'TEXTAREA'
      ) {
        setIsLockedHidden(prev => !prev)
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('keydown', handleKeyDown)
    handleMouseMove()

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('keydown', handleKeyDown)
      clearTimeout(timeoutId)
    }
  }, [isLockedHidden])

  const closeAllPopups = () => {
    setShowBgPicker(false)
    setShowMethodSelector(false)
    setShowVolume(false)
    setShowMusic(false)
  }

  return (
    <>
      {/* Hidden audio element for music */}
      <audio
        key={activeMusicTrack?.url || activeMusicId}
        ref={audioRef}
        src={activeMusicTrack.url}
        loop={!playlistMode}
        preload="auto"
        onEnded={() => {
          if (playlistMode) playNextInPlaylist()
        }}
        onLoadedMetadata={(e) => {
          if (
            e.target.duration > 0 &&
            e.target.currentTime === 0 &&
            !playlistMode &&
            !String(activeMusicId).startsWith('custom-music-')
          ) {
            e.target.currentTime = Math.random() * e.target.duration
          }
          if (isMusicPlaying) {
            e.target.play().catch(() => setIsMusicPlaying(false))
          }
        }}
      />

      <div
        className={`fixed bottom-0 left-0 right-0 z-30 transition-transform duration-300 pb-safe ${
          isVisible && !isLockedHidden ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="pixel-panel-dark border-t-2 border-outline !border-b-0 !border-l-0 !border-r-0 !shadow-none rounded-none">
          <div className="flex items-center justify-between px-3 sm:px-4 py-2 max-w-5xl mx-auto relative gap-1">

            {/* LEFT: Home + Method */}
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center text-ivory no-underline"
                title="Trang chủ"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </Link>

              <div className="flex items-center gap-2">
                {avatarUrl && (
                  <Link href="/profile" title="Hồ Sơ Của Tôi" className="flex items-center gap-2 mr-1">
                    <img src={avatarUrl} alt="Avatar" className="w-10 h-10 pixelated object-cover border-2 border-mint hover:border-mint-dark transition-colors cursor-pointer rounded-sm" />
                    {username && <span className="text-sm font-bold text-mint tracking-wider hidden sm:inline-block">{username}</span>}
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="pixel-btn-dark pixel-btn-sm h-10 w-10 flex items-center justify-center text-red-400 hover:text-red-300 transition-colors"
                  title="Đăng xuất"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                </button>
              </div>

              <div className="w-[2px] h-6 bg-outline mx-1" />

              {/* Method selector */}
              <div className="relative">
                <button
                  onClick={() => { closeAllPopups(); setShowMethodSelector(!showMethodSelector) }}
                  className="pixel-btn-dark px-3 py-1.5 flex flex-col items-start"
                >
                  <span className="font-pixel text-sm text-mint">{activeMethod.name}</span>
                  <span className="text-[10px] text-ivory/70">
                    {activeMethod.type === 'stopwatch'
                      ? 'Flow'
                      : `${activeMethod.workMinutes}w / ${activeMethod.breakMinutes}b`
                    }
                  </span>
                </button>

                {showMethodSelector && (
                  <div className="absolute bottom-full left-0 mb-2 w-[min(18rem,calc(100vw-1.5rem))] max-h-[min(70vh,28rem)] overflow-y-auto animate-slide-up">
                    <div className="pixel-window">
                      <div className="pixel-window-titlebar">
                        <span>method_selector.exe</span>
                        <div className="flex gap-1.5">
                          <div className="pixel-window-dot" onClick={() => setShowMethodSelector(false)} />
                        </div>
                      </div>
                      <div className="pixel-window-body bg-cream p-3">
                        <MethodSelector
                          activeMethod={activeMethod}
                          onChangeMethod={(id) => {
                            onChangeMethod(id)
                            setShowMethodSelector(false)
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Controls */}
            <div className="flex items-center gap-2">

              {/* Background picker */}
              <div className="relative">
                <button
                  onClick={() => { closeAllPopups(); setShowBgPicker(!showBgPicker) }}
                  className={`pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center ${showBgPicker ? 'text-mint border-mint' : 'text-ivory'}`}
                  title="Backgrounds"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <polyline points="21 15 16 10 5 21"/>
                  </svg>
                </button>

                {showBgPicker && (
                  <div className="absolute bottom-full right-0 mb-2 w-[min(20rem,calc(100vw-1.5rem))] sm:w-[400px] max-h-[min(70vh,32rem)] overflow-y-auto animate-slide-up">
                    <div className="pixel-window">
                      <div className="pixel-window-titlebar">
                        <span>display_settings.exe</span>
                        <div className="flex gap-1.5">
                          <div className="pixel-window-dot" onClick={() => setShowBgPicker(false)} />
                        </div>
                      </div>
                      <div className="pixel-window-body bg-cream p-0">
                        <BackgroundPicker
                          activeBackgroundId={activeBackgroundId}
                          onChange={(id) => onChangeBackground(id)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Timer toggle */}
              <button
                onClick={onToggleTimer}
                className={`pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center ${isTimerVisible ? 'text-mint border-mint' : 'text-ivory'}`}
                title="Ẩn/Hiện Đồng hồ"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </button>

              {/* Background volume */}
              <div className="relative">
                <button
                  onClick={() => { closeAllPopups(); setShowVolume(!showVolume) }}
                  className={`pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center ${showVolume ? 'text-mint border-mint' : 'text-ivory'}`}
                  title="Âm lượng video nền"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                    {bgVolume > 0 && <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>}
                    {bgVolume > 50 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>}
                    {bgVolume === 0 && <line x1="23" y1="1" x2="1" y2="23"/>}
                  </svg>
                </button>

                {showVolume && (
                  <div className="absolute bottom-full right-0 mb-2 w-48 animate-slide-up">
                    <div className="pixel-window">
                      <div className="pixel-window-titlebar">
                        <span>bg_volume.exe</span>
                        <div className="flex gap-1.5">
                          <div className="pixel-window-dot" onClick={() => setShowVolume(false)} />
                        </div>
                      </div>
                      <div className="pixel-window-body bg-cream p-4 flex flex-col gap-2">
                        <div className="flex justify-between items-center text-xs text-charcoal font-pixel mb-1">
                          <span>Âm lượng nền</span>
                          <span>{bgVolume}%</span>
                        </div>
                        <input
                          type="range"
                          min="0" max="100"
                          value={bgVolume}
                          onChange={(e) => onChangeVolume(parseInt(e.target.value))}
                          className="w-full accent-mint"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Music player */}
              <div className="relative">
                <button
                  onClick={() => { closeAllPopups(); setShowMusic(!showMusic) }}
                  className={`pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center ${isMusicPlaying ? 'text-mint border-mint' : 'text-ivory'}`}
                  title="Nhạc nền"
                >
                  {isMusicPlaying ? (
                    <span className="music-eq" aria-hidden>
                      <span /><span /><span />
                    </span>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 18V5l12-2v13"/>
                      <circle cx="6" cy="18" r="3"/>
                      <circle cx="18" cy="16" r="3"/>
                    </svg>
                  )}
                </button>

                {showMusic && (
                  <div className="absolute bottom-full right-0 mb-2 w-[min(18rem,calc(100vw-1.5rem))] max-h-[min(70vh,28rem)] overflow-y-auto animate-slide-up">
                    <div className="pixel-window">
                      <div className="pixel-window-titlebar">
                        <span>music_player.exe</span>
                        <div className="flex gap-1.5">
                          <div className="pixel-window-dot" onClick={() => setShowMusic(false)} />
                        </div>
                      </div>
                      <div className="pixel-window-body bg-cream p-3 flex flex-col gap-2 max-h-[70vh] overflow-y-auto">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setIsMusicPlaying(!isMusicPlaying)}
                            className="pixel-btn bg-charcoal text-ivory px-3 py-1 text-xs font-pixel"
                          >
                            {isMusicPlaying ? '⏸ TẠM DỪNG' : '▶ PHÁT'}
                          </button>
                          <label
                            className={`pixel-btn pixel-btn-mint px-2 py-1 text-[10px] font-pixel cursor-pointer ${
                              musicUploading || (customMusicTracks || []).length >= 5
                                ? 'opacity-50 pointer-events-none'
                                : ''
                            }`}
                          >
                            {musicUploading ? '...' : '+ UP'}
                            <input
                              type="file"
                              accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,.mp3,.wav,.ogg,.m4a"
                              className="hidden"
                              onChange={handleMusicUpload}
                              disabled={musicUploading}
                            />
                          </label>
                          {playlistMode && (
                            <button
                              type="button"
                              onClick={playNextInPlaylist}
                              className="pixel-btn pixel-btn-dark px-2 py-1 text-[10px] font-pixel"
                              title="Bài tiếp"
                            >
                              ⏭
                            </button>
                          )}
                        </div>

                        <div className="flex border-2 border-outline">
                          <button
                            type="button"
                            onClick={() => setMusicTab('tracks')}
                            className={`flex-1 py-1 text-[9px] font-pixel ${musicTab === 'tracks' ? 'bg-mint text-charcoal' : 'bg-cream text-charcoal/60'}`}
                          >
                            BÀI HÁT
                          </button>
                          <button
                            type="button"
                            onClick={() => setMusicTab('playlists')}
                            className={`flex-1 py-1 text-[9px] font-pixel border-l-2 border-outline ${musicTab === 'playlists' ? 'bg-mint text-charcoal' : 'bg-cream text-charcoal/60'}`}
                          >
                            PLAYLIST
                          </button>
                        </div>

                        {musicTab === 'tracks' ? (
                          <>
                            <div className="flex flex-col gap-1 max-h-36 overflow-y-auto">
                              {allMusicTracks.map(track => (
                                <div
                                  key={track.id}
                                  className={`flex items-center gap-1 px-1 py-0.5 rounded-sm ${
                                    activeMusicId === track.id ? 'bg-mint/20' : ''
                                  }`}
                                >
                                  <button
                                    onClick={() => {
                                      setActivePlaylistId(null)
                                      setActiveMusicId(track.id)
                                      setIsMusicPlaying(true)
                                    }}
                                    className="flex-1 flex items-center gap-2 px-1 py-1 text-xs font-pixel text-left text-charcoal/80"
                                  >
                                    <span>{track.icon || '♪'}</span>
                                    <span className="truncate">{track.name}</span>
                                    {activeMusicId === track.id && isMusicPlaying && (
                                      <span className="ml-auto music-eq shrink-0">
                                        <span /><span /><span />
                                      </span>
                                    )}
                                  </button>
                                  {activePlaylist && (
                                    <button
                                      type="button"
                                      onClick={() => toggleTrackInPlaylist(activePlaylist.id, track.id)}
                                      className={`text-[10px] font-pixel px-1 ${
                                        activePlaylist.trackIds.includes(track.id) ? 'text-mint-dark' : 'text-charcoal/40'
                                      }`}
                                      title="Thêm/xóa khỏi playlist đang chọn"
                                    >
                                      {activePlaylist.trackIds.includes(track.id) ? '✓' : '+'}
                                    </button>
                                  )}
                                  {track.filePath && (
                                    <button
                                      onClick={() => handleDeleteMusic(track)}
                                      className="text-red-500 text-sm px-1"
                                    >
                                      ×
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                            {(customMusicTracks || []).length === 0 && (
                              <p className="font-pixel text-[9px] text-charcoal/50">
                                Chưa có nhạc riêng — bấm + UP.
                              </p>
                            )}
                          </>
                        ) : (
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-1">
                              <input
                                value={newPlaylistName}
                                onChange={(e) => setNewPlaylistName(e.target.value)}
                                placeholder="Tên playlist"
                                className="pixel-input !text-[10px] !py-1 flex-1 !text-charcoal !bg-ivory"
                                maxLength={24}
                              />
                              <button
                                type="button"
                                className="pixel-btn pixel-btn-mint px-2 text-[9px]"
                                onClick={() => {
                                  if (!newPlaylistName.trim()) return
                                  addPlaylist(newPlaylistName.trim(), [activeMusicId])
                                  setNewPlaylistName('')
                                  showMusicToast('ĐÃ TẠO PLAYLIST')
                                }}
                              >
                                TẠO
                              </button>
                            </div>
                            <label className="flex items-center gap-2 font-pixel text-[9px] text-charcoal/70">
                              <input
                                type="checkbox"
                                checked={musicShuffle}
                                onChange={(e) => setMusicShuffle(e.target.checked)}
                              />
                              Shuffle (không lặp liền)
                            </label>
                            <button
                              type="button"
                              onClick={() => setActivePlaylistId(null)}
                              className={`text-left px-2 py-1 text-[10px] font-pixel ${!activePlaylistId ? 'bg-mint/20' : 'hover:bg-outline/10'} text-charcoal`}
                            >
                              ● Phát từng bài (loop)
                            </button>
                            {(playlists || []).map((pl) => (
                              <div key={pl.id} className="flex items-center gap-1 border border-charcoal/20 px-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActivePlaylistId(pl.id)
                                    const first = pl.trackIds?.[0]
                                    if (first) {
                                      setActiveMusicId(first)
                                      setIsMusicPlaying(true)
                                    }
                                  }}
                                  className={`flex-1 text-left py-1 text-[10px] font-pixel truncate ${
                                    activePlaylistId === pl.id ? 'text-mint-dark' : 'text-charcoal/70'
                                  }`}
                                >
                                  {activePlaylistId === pl.id ? '▶ ' : ''}{pl.name} ({pl.trackIds?.length || 0})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deletePlaylist(pl.id)}
                                  className="text-red-500 px-1 text-sm"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                            {(playlists || []).length === 0 && (
                              <p className="font-pixel text-[9px] text-charcoal/50">
                                Tạo playlist rồi tick + trên tab Bài hát để thêm track.
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex flex-col gap-1 border-t border-charcoal/10 pt-2">
                          <div className="flex justify-between items-center text-[10px] text-charcoal/70 font-pixel">
                            <span>Âm lượng</span>
                            <span>{musicVolume}%</span>
                          </div>
                          <input
                            type="range"
                            min="0" max="100"
                            value={musicVolume}
                            onChange={(e) => setMusicVolume(parseInt(e.target.value))}
                            className="w-full accent-mint"
                          />
                        </div>

                        {musicToast && (
                          <p className={`text-[10px] font-pixel ${musicToast.type === 'error' ? 'text-red-600' : 'text-mint-dark'}`}>
                            {musicToast.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Notes */}
              <button
                onClick={onToggleNotes}
                className={`pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center ${isNotesOpen ? 'text-mint border-mint' : 'text-ivory'}`}
                title="Notes (N)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9"/>
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                </svg>
              </button>

              <FullscreenToggle />

              {/* Hide toolbar */}
              <button
                onClick={() => setIsLockedHidden(true)}
                className="pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center text-ivory/70 hover:text-ivory ml-1"
                title="Ẩn thanh công cụ (Phím H)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Floating unhide button */}
      {isLockedHidden && (
        <button
          onClick={() => setIsLockedHidden(false)}
          className="fixed bottom-4 right-4 z-40 pixel-btn-dark pixel-btn-sm w-11 h-11 touch-target flex items-center justify-center text-ivory/50 hover:text-ivory animate-fade-in mb-[env(safe-area-inset-bottom,0px)]"
          title="Hiện thanh công cụ (Phím H)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
      )}
    </>
  )
}
