'use client'

export default function SoundSlider({ sound, volume, isPlaying, onVolumeChange, onToggle }) {
  return (
    <div className="flex items-center gap-2">
      <button 
        onClick={onToggle}
        className={`w-7 h-7 flex-shrink-0 flex items-center justify-center border-2 border-outline rounded-sm text-sm transition-colors ${isPlaying ? 'bg-mint' : 'bg-surface text-white opacity-60'}`}
        title={isPlaying ? 'Tắt' : 'Bật'}
      >
        {sound.icon}
      </button>
      
      <div className="flex flex-col flex-1 gap-1 min-w-0">
        <div className="flex justify-between items-center">
          <span className="font-pixel text-[10px] text-[#1a1a1a] truncate">{sound.name}</span>
          <span className="font-pixel text-[10px] text-[#1a1a1a] opacity-70">{Math.round(volume * 100)}%</span>
        </div>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={volume} 
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          disabled={!isPlaying}
          className={`w-full h-1 bg-outline/20 rounded-none appearance-none outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#1a1a1a] [&::-webkit-slider-thumb]:cursor-pointer ${!isPlaying ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
      </div>
    </div>
  )
}
