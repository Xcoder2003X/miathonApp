'use client'

/**
 * SyllableText.jsx
 * Affiche le texte extrait avec :
 * - Police OpenDyslexic
 * - Syllabes colorées alternées (vert / violet)
 * - Surlignage karaoké de la syllabe en cours de lecture
 * - Fond crème, espacement augmenté
 */

export default function SyllableText({ sentences, activeSyllableIndex, language }) {
  if (!sentences || sentences.length === 0) return null

  // Compteur global de syllabes pour le surlignage karaoké
  let globalSylIndex = 0

  const isRTL = language === 'ar'

  return (
    <div
      className="dyslexic-zone animate-fade-up"
      dir={isRTL ? 'rtl' : 'ltr'}
      style={{ textAlign: isRTL ? 'right' : 'left' }}
    >
      {sentences.map((sentence, sIdx) => (
        <p key={sIdx} className="mb-4 last:mb-0">
          {sentence.words.map((wordObj, wIdx) => {
            // Espace entre les mots (sauf avant ponctuation)
            const needsSpace = wIdx > 0 && !isPunctuation(wordObj.word)

            return (
              <span key={wIdx}>
                {needsSpace && <span> </span>}
                {wordObj.syllables.map((syl, sylIdx) => {
                  const currentGlobalIndex = globalSylIndex++
                  const isActive = currentGlobalIndex === activeSyllableIndex
                  // Alternance couleur : pair = sage (vert), impair = violet
                  const colorClass = (wIdx % 2 === 0) ? 'syl-a' : 'syl-b'

                  return (
                    <span
                      key={sylIdx}
                      className={`
                        ${colorClass}
                        ${isActive ? 'syl-active' : ''}
                      `}
                      style={{
                        transition: 'background 0.15s ease',
                        borderRadius: isActive ? '4px' : undefined,
                        padding: isActive ? '0 3px' : undefined,
                      }}
                    >
                      {syl}
                    </span>
                  )
                })}
              </span>
            )
          })}
        </p>
      ))}
    </div>
  )
}

// Détecte si un token est de la ponctuation
function isPunctuation(word) {
  return /^[.,;:!?؟،]$/.test(word)
}