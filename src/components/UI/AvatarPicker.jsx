'use client'

import { useState, useEffect } from 'react'
import { createClient } from '../../lib/supabase/client'
import Image from 'next/image'

const AVATARS = [
  { id: 'hust_boy', url: '/avatars/hust_boy.png', label: 'Sinh Viên HUST' },
  { id: 'hnue_girl', url: '/avatars/hnue_girl.png', label: 'Sinh Viên HNUE' },
  { id: 'hs_boy', url: '/avatars/hs_boy.png', label: 'Nam Sinh' },
  { id: 'hs_girl', url: '/avatars/hs_girl.png', label: 'Nữ Sinh' },
  { id: 'cat', url: '/avatars/cat.png', label: 'Mèo Học Giả' },
  { id: 'dog', url: '/avatars/dog.png', label: 'Chó Thanh Lịch' },
]

export default function AvatarPicker({
  forceOpen = false,
  onClose = null,
  onSaved = null,
}) {
  const [isOpen, setIsOpen] = useState(forceOpen)
  const [selectedAvatar, setSelectedAvatar] = useState(null)
  const [loading, setLoading] = useState(!forceOpen)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (forceOpen) return
    async function checkAvatar() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const avatarUrl = user.user_metadata?.avatar_url
        if (!avatarUrl || !avatarUrl.startsWith('/avatars/')) {
          setIsOpen(true)
        }
      }
      setLoading(false)
    }
    checkAvatar()
  }, [forceOpen])

  if (!isOpen || loading) return null

  const handleSave = async () => {
    if (!selectedAvatar) return
    setSaving(true)

    const { data: { user }, error } = await supabase.auth.updateUser({
      data: { avatar_url: selectedAvatar },
    })

    if (error || !user) {
      alert('Lỗi khi lưu avatar: ' + (error?.message || 'unknown'))
      setSaving(false)
      return
    }

    const username =
      user.user_metadata?.username || user.email?.split('@')[0] || 'learner'

    // Đồng bộ bảng profiles (leaderboard / friends đọc từ đây / public_profiles)
    const { error: profileError } = await supabase.from('profiles').upsert(
      {
        id: user.id,
        avatar_url: selectedAvatar,
        username,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )

    if (profileError) {
      console.error('profiles avatar sync:', profileError)
      alert(
        'Avatar auth đã lưu nhưng chưa đồng bộ bảng xếp hạng: ' +
          profileError.message
      )
      setSaving(false)
      return
    }

    setIsOpen(false)
    onSaved?.(selectedAvatar, user)
    if (onClose) onClose()
    else window.location.reload()
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-pixel">
      <div className="pixel-panel p-6 max-w-2xl w-full animate-fade-up relative">
        {forceOpen && (
          <button
            onClick={() => {
              setIsOpen(false)
              if (onClose) onClose()
            }}
            className="absolute top-4 right-4 text-charcoal hover:text-red-500 font-bold p-2"
          >
            ✕
          </button>
        )}
        <h2 className="text-xl text-charcoal mb-2 uppercase tracking-wider text-center border-b-2 border-outline pb-4">
          CHỌN NHÂN VẬT CỦA BẠN
        </h2>
        <p className="text-center text-[10px] text-charcoal/60 mb-6 uppercase tracking-widest mt-2">
          HÃY CHỌN MỘT AVATAR ĐỂ BẮT ĐẦU HÀNH TRÌNH
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {AVATARS.map((avatar) => (
            <div
              key={avatar.id}
              onClick={() => setSelectedAvatar(avatar.url)}
              className={`relative cursor-pointer transition-transform ${
                selectedAvatar === avatar.url ? 'scale-110 z-10' : 'hover:scale-105'
              }`}
            >
              <div
                className={`aspect-square relative pixel-panel p-1 ${
                  selectedAvatar === avatar.url ? '!border-mint !bg-mint/20' : ''
                }`}
              >
                <Image
                  src={avatar.url}
                  alt={avatar.label}
                  fill
                  className="object-cover pixelated"
                />
              </div>
              <div
                className={`text-[8px] text-center mt-2 uppercase tracking-wider ${
                  selectedAvatar === avatar.url
                    ? 'text-mint-dark font-bold'
                    : 'text-charcoal'
                }`}
              >
                {avatar.label}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={handleSave}
            disabled={!selectedAvatar || saving}
            className={`pixel-btn pixel-btn-mint px-8 ${
              !selectedAvatar || saving ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {saving ? 'ĐANG LƯU...' : 'XÁC NHẬN'}
          </button>
        </div>
      </div>
    </div>
  )
}
