'use client'

/**
 * VoiceControls.jsx
 * Contrôles de lecture vocale : Play, Pause, Stop, Vitesse
 * Utilise Web Speech API via speechUtils.js
 *
 * Doc SpeechSynthesis : https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { speak, stopSpeech, isSpeechSupported } from '../lib/speechUtils'

export default function VoiceControls({ text, language, onSyllableChange }) {
  const [isPlaying,     setIsPlaying]     = useState(false)
  const [speed,         setSpeed]         = useState(0.8)  // Lent par défaut pour dyslexiques
  const [supported,     setSupported]     = useState(true)
  const utteranceRef = useRef(null)

  // Vérifie le support Web Speech API au montage
  useEffect(() => {
    setSupported(isSpeechSupported())
  }, [])

  // Nettoie la lecture quand le composant est démonté
  useEffect(() => {
    return () => stopSpeech()
  }, [])

  // ── Lecture ─────────────────────────────────────────────────────────────
  const handlePlay = useCallback(() => {
    if (!text || !supported) return

    // Choisit la langue vocale selon la langue détectée
    const voiceLang = language === 'ar' ? 'ar-MA' : 'fr-FR'

    setIsPlaying(true)

    utteranceRef.current = speak(text, {
      lang: voiceLang,
      rate: speed,
      // onBoundary : déclenché à chaque mot → on cherche la syllabe correspondante
      onBoundary: (charIndex, charLength) => {
        // Calcule l'index de syllabe approximatif basé sur la position du caractère
        // Approximation suffisante pour le karaoké
        const progress = charIndex / text.length
        const estimatedSylIndex = Math.floor(progress * countSyllables(text))
        onSyllableChange?.(estimatedSylIndex)
      },
      onEnd: () => {
        setIsPlaying(false)
        onSyllableChange?.(-1) // Reset surlignage
      },
      onStart: () => setIsPlaying(true),
    })
  }, [text, language, speed, supported, onSyllableChange])

  // ── Pause / Reprendre ────────────────────────────────────────────────────
  const handlePauseResume = () => {
    if (!window.speechSynthesis) return
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
      setIsPlaying(true)
    } else {
      window.speechSynthesis.pause()
      setIsPlaying(false)
    }
  }

  // ── Arrêt ────────────────────────────────────────────────────────────────
  const handleStop = () => {
    stopSpeech()
    setIsPlaying(false)
    onSyllableChange?.(-1)
  }

  // ── Changement de vitesse ────────────────────────────────────────────────
  const speeds = [
    { label: '🐢 Très lent', value: 0.6 },
    { label: '🚶 Lent',      value: 0.8 },
    { label: '🚴 Normal',    value: 1.0 },
    { label: '🚀 Rapide',    value: 1.3 },
  ]

  if (!supported) {
    return (
      <div className="p-4 rounded-xl text-center text-sm"
        style={{ background: 'rgba(229,81,81,0.1)', border: '1px solid rgba(229,81,81,0.2)', color: '#e55' }}>
        ⚠️ Votre navigateur ne supporte pas la lecture vocale.
        Utilisez Chrome ou Safari.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">

      {/* ── Contrôles principaux ─────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Play / Pause */}
        {!isPlaying ? (
          <button
            className="btn-primary flex items-center gap-2 px-6"
            onClick={handlePlay}
            disabled={!text}
          >
            <span className="text-lg">▶</span>
            Lire à voix haute
          </button>
        ) : (
          <button
            className="btn-primary flex items-center gap-2 px-6"
            onClick={handlePauseResume}
            style={{ background: '#52b788' }}
          >
            <span className="text-lg">⏸</span>
            Pause
          </button>
        )}

        {/* Stop */}
        {isPlaying && (
          <button className="btn-ghost flex items-center gap-2" onClick={handleStop}>
            <span>⏹</span> Stop
          </button>
        )}
      </div>

      {/* ── Sélecteur de vitesse ─────────────────────────────────────────── */}
      <div>
        <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">
          Vitesse de lecture
        </p>
        <div className="flex gap-2 flex-wrap">
          {speeds.map(s => (
            <button
              key={s.value}
              onClick={() => {
                setSpeed(s.value)
                // Si lecture en cours, relancer avec nouvelle vitesse
                if (isPlaying) {
                  stopSpeech()
                  setTimeout(() => handlePlay(), 100)
                }
              }}
              className="btn-ghost text-xs px-3 py-2"
              style={speed === s.value ? {
                background: 'rgba(127,119,221,0.2)',
                borderColor: 'rgba(127,119,221,0.5)',
                color: '#7F77DD',
              } : {}}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Indicateur de lecture ────────────────────────────────────────── */}
      {isPlaying && (
        <div className="flex items-center gap-2 text-sm"
          style={{ color: '#52b788' }}>
          <span className="animate-pulse-soft">🔊</span>
          <span>Lecture en cours...</span>
        </div>
      )}
    </div>
  )
}

// Estime le nombre de syllabes dans un texte (pour le karaoké)
function countSyllables(text) {
  const vowels = 'aeiouyàâäéèêëîïôùûü'
  return text.split('').filter(c => vowels.includes(c.toLowerCase())).length || 1
}