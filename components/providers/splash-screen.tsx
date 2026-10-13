'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'

export function SplashScreen() {
  const [visible, setVisible] = useState(true)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    // Start fade-out after 1.8 seconds (gives more time to see the zoom loop)
    const fadeTimer = setTimeout(() => {
      setFading(true)
    }, 1800)

    // Remove from DOM after fade completes (400ms transition)
    const removeTimer = setTimeout(() => {
      setVisible(false)
    }, 2200)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(removeTimer)
    }
  }, [])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        transition: 'opacity 400ms ease',
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? 'none' : 'all',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          // First: pop in, then immediately hand off to the continuous zoom loop
          animation: 'splashEntry 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, splashZoom 0.9s ease-in-out 0.45s infinite',
        }}
      >
        <Image
          src="/splash-logo.png"
          alt="PickaBook"
          width={420}
          height={420}
          priority
          style={{ objectFit: 'contain' }}
        />
      </div>

      <style>{`
        /* Entry pop: scale up from small → natural size */
        @keyframes splashEntry {
          0%   { transform: scale(0.65); opacity: 0; }
          100% { transform: scale(1);    opacity: 1; }
        }

        /* Continuous zoom in → zoom out while splash is visible */
        @keyframes splashZoom {
          0%   { transform: scale(1);    }
          50%  { transform: scale(1.12); }
          100% { transform: scale(1);    }
        }
      `}</style>
    </div>
  )
}
