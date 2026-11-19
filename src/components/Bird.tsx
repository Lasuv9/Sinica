import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { getSkinImage } from '@/lib/utils'

interface BirdProps {
  skinId: string
  fatLevel: number
  isPopping: boolean
  reward?: number
  onTap: () => void
}

type Flame = { id: number; x: number }

function BirdInner({ skinId, fatLevel, isPopping, reward = 1, onTap }: BirdProps) {
  const src = getSkinImage(skinId, fatLevel)
  const btnRef = useRef<HTMLButtonElement>(null)
  const coinRef = useRef<HTMLDivElement>(null)
  const flameId = useRef(0)
  const [flames, setFlames] = useState<Flame[]>([])
  const isFire = skinId === 'fire-bird'

  // Spawn light fire burst only for fire-bird on each pop
  useEffect(() => {
    if (!isPopping || !isFire) return
    const id = ++flameId.current
    const x = -18 + Math.random() * 36
    setFlames((prev) => [...prev.slice(-2), { id, x }])
  }, [isPopping, isFire])

  const removeFlame = useCallback((id: number) => {
    setFlames((prev) => prev.filter((f) => f.id !== id))
  }, [])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault()
      const btn = btnRef.current
      const coin = coinRef.current
      if (btn) btn.classList.add('pressed')
      if (coin) {
        const rect = coin.getBoundingClientRect()
        const nx = Math.max(
          -1,
          Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2))
        )
        const ny = Math.max(
          -1,
          Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2))
        )
        coin.style.setProperty('--tilt-x', `${(-ny * 14).toFixed(1)}deg`)
        coin.style.setProperty('--tilt-y', `${(nx * 14).toFixed(1)}deg`)
      }
      onTap()
    },
    [onTap]
  )

  const clearPress = useCallback(() => {
    btnRef.current?.classList.remove('pressed')
    const coin = coinRef.current
    if (coin) {
      coin.style.setProperty('--tilt-x', '0deg')
      coin.style.setProperty('--tilt-y', '0deg')
    }
  }, [])

  return (
    <button
      ref={btnRef}
      type="button"
      className={`bird-container ${isPopping ? 'popping' : ''} ${isFire ? 'fire-skin' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerUp={clearPress}
      onPointerCancel={clearPress}
      onPointerLeave={clearPress}
      aria-label="Тапнуть синицу"
    >
      <div ref={coinRef} className="bird-coin">
        <div className="bird-coin-ring" />
        <div className="bird-coin-inner">
          <img src={src} alt="Синица" className="bird" draggable={false} />
        </div>
        <div className="bird-coin-shine" />
      </div>

      {/* Fire only for fire-bird — bottom of button, rises and fades */}
      {isFire &&
        flames.map((f) => (
          <span
            key={f.id}
            className="fire-flame"
            style={{ left: `calc(50% + ${f.x}px)` }}
            onAnimationEnd={() => removeFlame(f.id)}
          />
        ))}

      {isPopping && (
        <>
          <span className="spark s1" />
          <span className="spark s2" />
          <span className="spark s3" />
          <div className={`floating-reward ${reward > 1 ? 'big' : ''}`}>+{reward}</div>
        </>
      )}
    </button>
  )
}

export const Bird = memo(BirdInner)
