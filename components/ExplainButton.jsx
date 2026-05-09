'use client'

/**
 * ExplainButton.jsx
 * Bouton "Je comprends pas" → appelle /api/explain → affiche explication en darija
 */

import { useState } from 'react'

export default function ExplainButton({ text, language }) {
  const [explanation, setExplanation] = useState(null)
  const [isLoading,   setIsLoading]   = useState(false)
  const [isOpen,      setIsOpen]      = useState(false)

  const handleExplain = async () => {
    if (!text) return

    setIsLoading(true)
    setIsOpen(true)

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language }),
      })

      const data = await response.json()
      if (data.success) {
        setExplanation(data.explanation)
      } else {
        setExplanation("Maaref nfhem had lkalam daba 😅 Essaie encore.")
      }
    } catch {
      setExplanation("Kayn chi mochkil m3a l-internet. Essaie encore.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Bouton déclencheur */}
      <button
        className="btn-secondary flex items-center gap-2 self-start"
        onClick={isOpen ? () => { setIsOpen(false); setExplanation(null) } : handleExplain}
        disabled={isLoading || !text}
      >
        {isLoading ? (
          <>
            <span className="animate-spin">⏳</span>
            Claude réfléchit...
          </>
        ) : isOpen ? (
          <>❌ Fermer l'explication</>
        ) : (
          <>❓ Je comprends pas ce texte</>
        )}
      </button>

      {/* Bulle d'explication en darija */}
      {isOpen && (
        <div
          className="animate-fade-up p-5 rounded-2xl"
          style={{
            background: 'rgba(82,183,136,0.08)',
            border: '1px solid rgba(82,183,136,0.25)',
          }}
        >
          <div className="flex items-start gap-3">
            {/* Avatar robot */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: 'rgba(82,183,136,0.15)' }}
            >
              🤖
            </div>

            <div>
              <p className="text-xs font-semibold mb-2 uppercase tracking-wider"
                style={{ color: '#52b788' }}>
                Claude t'explique en darija
              </p>

              {isLoading ? (
                /* Skeleton loading */
                <div className="flex flex-col gap-2">
                  {[100, 85, 70].map((w, i) => (
                    <div
                      key={i}
                      className="shimmer h-4 rounded-full"
                      style={{ width: `${w}%` }}
                    />
                  ))}
                </div>
              ) : (
                <p
                  className="text-base leading-relaxed"
                  style={{
                    color: '#d4e8dc',
                    fontFamily: 'Sora, sans-serif',
                    fontSize: '1rem',
                    lineHeight: '1.7',
                  }}
                >
                  {explanation}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}