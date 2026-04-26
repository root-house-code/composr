import { useState } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  tip: string
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export default function Tooltip({ tip, children, className, style }: Props) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  return (
    <span
      className={className}
      style={style}
      onMouseMove={e => setPos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setPos(null)}
    >
      {children}
      {pos && createPortal(
        <div
          className="fixed pointer-events-none z-[9999] px-2 py-1 rounded"
          style={{
            left: pos.x + 14,
            top: pos.y - 36,
            background: '#2a1e12',
            color: '#fff',
            border: '1px solid #6a4a28',
            boxShadow: '0 2px 10px rgba(0,0,0,0.7)',
            fontSize: 11,
            lineHeight: 1.45,
            maxWidth: 220,
            whiteSpace: 'normal',
          }}
        >{tip}</div>,
        document.body
      )}
    </span>
  )
}
