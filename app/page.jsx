'use client'

/**
 * page.jsx — Page principale DyslexIA
 *
 * Flux :
 * 1. L'utilisateur uploade une photo du manuel
 * 2. On envoie à /api/analyze (Claude Vision)
 * 3. On affiche le texte reformaté avec TextReader
 */

import { useState } from 'react'
import UploadZone  from '../components/UploadZone'
import TextReader  from '../components/TextReader'

export default function Home() {
  const [isLoading,  setIsLoading]  = useState(false)
  const [result,     setResult]     = useState(null)  // { sentences, rawText, language }
  const [error,      setError]      = useState(null)
  const [step,       setStep]       = useState('upload') // 'upload' | 'result'

  // ── Reçoit l'image de UploadZone et appelle l'API ─────────────────────
  const handleImageReady = async ({ base64, mediaType }) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mediaType }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Erreur inconnue')
      }

      setResult({
        sentences: data.sentences,
        rawText:   data.rawText,
        language:  data.language,
      })
      setStep('result')

    } catch (err) {
      setError(err.message || 'Une erreur est survenue. Réessaie.')
    } finally {
      setIsLoading(false)
    }
  }

  // ── Reset complet ─────────────────────────────────────────────────────
  const handleReset = () => {
    setResult(null)
    setError(null)
    setStep('upload')
  }

  return (
    <main className="min-h-screen" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>

      {/* ── Bruit de fond subtil ─────────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.08'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-4 py-10">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <header className="text-center mb-10">
          {/* Logo */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 text-3xl"
            style={{ background: 'rgba(127,119,221,0.15)', border: '1px solid rgba(127,119,221,0.3)' }}>
            🧠
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight mb-2"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #a8a0ff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
            DyslexIA
          </h1>

          <p className="text-white/50 text-base max-w-sm mx-auto leading-relaxed">
            Transforme n'importe quelle page de manuel scolaire
            en texte facile à lire pour les enfants dyslexiques
          </p>

          {/* Badge Miathon */}
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full text-xs font-semibold"
            style={{
              background: 'rgba(82,183,136,0.1)',
              border: '1px solid rgba(82,183,136,0.25)',
              color: '#52b788',
            }}>
            🏆 Projet Miathon 2026 · ODD 4 · ODD 10
          </div>
        </header>

        {/* ── Étapes visuelles ────────────────────────────────────────────── */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[
            { num: 1, label: 'Photo du manuel', key: 'upload' },
            { num: 2, label: 'Analyse IA',      key: 'analyze' },
            { num: 3, label: 'Lecture facile',  key: 'result' },
          ].map((s, i) => {
            const isActive = (s.key === step) || (s.key === 'analyze' && isLoading)
            const isDone   = (step === 'result' && s.key !== 'result')
            return (
              <div key={s.key} className="flex items-center gap-2">
                {i > 0 && (
                  <div className="w-8 h-px" style={{
                    background: isDone ? '#52b788' : 'rgba(255,255,255,0.1)'
                  }} />
                )}
                <div className="flex items-center gap-1.5">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                    style={{
                      background: isDone  ? '#52b788'
                                : isActive ? '#7F77DD'
                                : 'rgba(255,255,255,0.1)',
                      color: (isDone || isActive) ? 'white' : '#888',
                    }}
                  >
                    {isDone ? '✓' : s.num}
                  </div>
                  <span className="text-xs hidden sm:block"
                    style={{ color: isActive ? '#e8e8f0' : '#555' }}>
                    {s.label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Carte principale ─────────────────────────────────────────────── */}
        <div
          className="rounded-3xl p-6 sm:p-8"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Erreur */}
          {error && (
            <div
              className="mb-6 p-4 rounded-xl flex items-start gap-3 animate-fade-up"
              style={{
                background: 'rgba(229,81,81,0.08)',
                border: '1px solid rgba(229,81,81,0.25)',
              }}
            >
              <span className="text-xl">⚠️</span>
              <div>
                <p className="font-semibold text-sm" style={{ color: '#e55' }}>
                  Erreur
                </p>
                <p className="text-sm text-white/60 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Étape Upload */}
          {step === 'upload' && (
            <div className="animate-fade-up">
              <h2 className="text-lg font-semibold text-white mb-1">
                📸 Prends une photo de la page
              </h2>
              <p className="text-sm text-white/40 mb-6">
                Manuel en arabe ou en français — Claude lit les deux
              </p>
              <UploadZone onImageReady={handleImageReady} isLoading={isLoading} />
            </div>
          )}

          {/* Étape Résultat */}
          {step === 'result' && result && (
            <div>
              <TextReader
                sentences={result.sentences}
                rawText={result.rawText}
                language={result.language}
              />

              {/* Bouton recommencer */}
              <div className="mt-8 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <button
                  className="btn-ghost w-full flex items-center justify-center gap-2"
                  onClick={handleReset}
                >
                  📖 Analyser une autre page
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Statistiques impact ──────────────────────────────────────────── */}
        {step === 'upload' && (
          <div className="grid grid-cols-3 gap-4 mt-8 animate-fade-up"
            style={{ animationDelay: '0.2s', opacity: 0, animationFillMode: 'forwards' }}>
            {[
              { num: '10%',     label: 'des enfants marocains ont la dyslexie' },
              { num: '0',       label: 'orthophoniste dans la plupart des zones rurales' },
              { num: '3 sec',   label: 'pour transformer une page de manuel' },
            ].map((stat, i) => (
              <div key={i}
                className="text-center p-4 rounded-2xl"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}>
                <div className="text-2xl font-extrabold mb-1"
                  style={{ color: '#7F77DD' }}>
                  {stat.num}
                </div>
                <p className="text-xs text-white/40 leading-tight">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <footer className="text-center mt-10 text-xs text-white/20">
          DyslexIA · Construit avec Claude API · Miathon 2026
        </footer>

      </div>
    </main>
  )
}