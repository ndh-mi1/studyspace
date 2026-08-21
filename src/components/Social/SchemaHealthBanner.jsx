'use client'

import { useEffect, useRef, useState } from 'react'
import { checkSupabaseSchemaHealth } from '../../lib/supabaseHealth'

export default function SchemaHealthBanner() {
  const [report, setReport] = useState(null)
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true
    let cancelled = false
    checkSupabaseSchemaHealth().then((r) => {
      if (!cancelled) setReport(r)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!report || report.ok) return null

  return (
    <div className="pixel-panel-dark border-2 border-yellow-500/70 p-4 mb-8 relative z-10 max-w-4xl mx-auto">
      <p className="font-pixel text-sm text-yellow-400 tracking-wider mb-2">
        CẢNH BÁO SCHEMA / SUPABASE
      </p>
      <p className="font-pixel text-[10px] text-ivory/80 leading-relaxed mb-3">
        {report.hint}
      </p>
      <ul className="space-y-1 mb-2">
        {report.failed.map((f) => (
          <li key={f.name} className="font-pixel text-[9px] text-red-300 break-words">
            [{f.kind}] {f.name}
            {f.code ? ` ${f.code}` : ''}: {f.message}
          </li>
        ))}
      </ul>
      <p className="font-pixel text-[9px] text-ivory/40">
        Sau khi chạy SQL: Settings → API → Reload schema (hoặc NOTIFY pgrst).
      </p>
    </div>
  )
}
