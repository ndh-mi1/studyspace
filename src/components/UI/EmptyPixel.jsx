'use client'

/**
 * Empty state pixel — dashed box + optional avatar + CTA.
 */
export default function EmptyPixel({
  imageSrc = '/avatars/cat.png',
  title,
  body,
  actionLabel,
  onAction,
}) {
  return (
    <div className="border-2 border-dashed border-outline/50 p-6 flex flex-col items-center text-center gap-3 bg-black/20">
      {imageSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt=""
          className="w-14 h-14 object-cover border-2 border-outline pixelated opacity-90"
        />
      )}
      {title && (
        <p className="font-pixel text-xs text-mint tracking-wider uppercase">{title}</p>
      )}
      {body && (
        <p className="font-pixel text-[10px] text-gray-400 leading-relaxed max-w-xs">{body}</p>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="pixel-btn pixel-btn-mint pixel-btn-sm text-[10px] mt-1">
          {actionLabel}
        </button>
      )}
    </div>
  )
}
