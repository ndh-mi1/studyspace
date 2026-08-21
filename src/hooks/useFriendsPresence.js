'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '../lib/supabase/client'

/**
 * Presence phòng học async — channel chung, chỉ hiện bạn bè accepted.
 * payload: { user_id, username, avatar_url, status: 'idle'|'focus', method_name }
 */
export function useFriendsPresence({
  enabled = true,
  status = 'idle',
  methodName = '',
}) {
  const supabase = createClient()
  const [peers, setPeers] = useState([])
  const [ready, setReady] = useState(false)
  const channelRef = useRef(null)
  const friendIdsRef = useRef(new Set())
  const selfRef = useRef(null)

  const rebuildPeers = useCallback(() => {
    const channel = channelRef.current
    if (!channel) return
    const state = channel.presenceState()
    const selfId = selfRef.current?.id
    const friends = friendIdsRef.current
    const list = []

    Object.values(state).forEach((presences) => {
      const p = Array.isArray(presences) ? presences[0] : presences
      if (!p?.user_id || p.user_id === selfId) return
      if (!friends.has(p.user_id)) return
      list.push(p)
    })

    list.sort((a, b) => {
      if (a.status === b.status) return (a.username || '').localeCompare(b.username || '')
      return a.status === 'focus' ? -1 : 1
    })
    setPeers(list)
  }, [])

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    let channel

    async function start() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || cancelled) return

      selfRef.current = user

      const { data: friendships } = await supabase
        .from('friendships')
        .select('requester_id, addressee_id')
        .eq('status', 'accepted')
        .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)

      const ids = new Set(
        (friendships || []).map((f) =>
          f.requester_id === user.id ? f.addressee_id : f.requester_id
        )
      )
      friendIdsRef.current = ids

      if (ids.size === 0) {
        setReady(true)
        setPeers([])
        return
      }

      channel = supabase.channel('studyspace-presence', {
        config: { presence: { key: user.id } },
      })
      channelRef.current = channel

      channel.on('presence', { event: 'sync' }, () => rebuildPeers())
      channel.on('presence', { event: 'join' }, () => rebuildPeers())
      channel.on('presence', { event: 'leave' }, () => rebuildPeers())

      await channel.subscribe(async (subStatus) => {
        if (subStatus !== 'SUBSCRIBED' || cancelled) return
        const username =
          user.user_metadata?.username ||
          user.email?.split('@')[0] ||
          'learner'
        await channel.track({
          user_id: user.id,
          username,
          avatar_url: user.user_metadata?.avatar_url || '/avatars/hust_boy.png',
          status,
          method_name: methodName || '',
          updated_at: Date.now(),
        })
        setReady(true)
      })
    }

    start()

    return () => {
      cancelled = true
      if (channel) {
        supabase.removeChannel(channel)
      }
      channelRef.current = null
    }
  }, [enabled, rebuildPeers])

  // Update presence payload when focus status changes
  useEffect(() => {
    const channel = channelRef.current
    const user = selfRef.current
    if (!channel || !user || !ready) return

    channel.track({
      user_id: user.id,
      username:
        user.user_metadata?.username ||
        user.email?.split('@')[0] ||
        'learner',
      avatar_url: user.user_metadata?.avatar_url || '/avatars/hust_boy.png',
      status,
      method_name: methodName || '',
      updated_at: Date.now(),
    })
  }, [status, methodName, ready])

  return { peers, ready, friendCount: friendIdsRef.current.size }
}
