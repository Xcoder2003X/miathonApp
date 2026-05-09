'use client'

/**
 * TextReader.jsx
 * Composant principal de lecture — assemble :
 * - SyllableText (texte reformaté)
 * - VoiceControls (lecture vocale)
 * - ExplainButton (explication darija)
 */

import { useState } from 'react'
import SyllableText  from './SyllableText'
import VoiceControls from './VoiceControls'
import ExplainButton from './ExplainButton'

export default function TextReader({ sentences, rawText, language }) {
  const [activeSyllableIndex, setActiveSyllableIndex] = useState(-1)
  const [fontSize, setFontSize] = useState(1.15) // rem

  if (!sentences || sentences.length === 0) return null

  return (
    <div className="flex flex-col gap-6 animate-fade-up">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">
            ✅ Texte adapté prêt
          </h2>
          <p className="text-sm text-white/40 mt-1">
            {language === 'ar' ? '🇲🇦 Arabe détecté' : '🇫🇷 Français détecté'}
            {' · '}Police OpenDyslexic · Syllabes colorées
          </p>
        </div>

        {/* Contrôle taille police */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/30">Taille :</span>
          <button
            className="btn-ghost px-3 py-1 text-sm"
            onClick={() => setFontSize(s => Math.max(0.9, s - 0.1))}
          >
            A-
          </button>
          <button
            className="btn-ghost px-3 py-1 text-sm"
            onClick={() => setFontSize(s => Math.min(2.0, s + 0.1))}
          >
            A+
          </button>
        </div>
      </div>

      {/* ── Zone de texte dyslexie ───────────────────────────────────────── */}
      <div style={{ fontSize: `${fontSize}rem` }}>
        <SyllableText
          sentences={sentences}
          activeSyllableIndex={activeSyllableIndex}
          language={language}
        />
      </div>

      {/* ── Séparateur ──────────────────────────────────────────────────── */}
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)' }} />

      {/* ── Contrôles vocaux ────────────────────────────────────────────── */}
      <div>
        <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          🔊 Lecture à voix haute
        </h3>
        <VoiceControls
          text={rawText}
          language={language}
          onSyllableChange={setActiveSyllableIndex}
        />
      </div>

      {/* ── Séparateur ──────────────────────────────────────────────────── */}
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)' }} />

      {/* ── Explication darija ───────────────────────────────────────────── */}
      <div>
        <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">
          💬 Tu comprends pas ?
        </h3>
        <ExplainButton text={rawText} language={language} />
      </div>

    </div>
  )
}