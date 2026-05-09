/**
 * speechUtils.js
 * Utilitaires pour la lecture vocale via Web Speech API
 *
 * Doc officielle : https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
 * SpeechSynthesis : https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis
 */

/**
 * Retourne la meilleure voix disponible pour une langue donnée
 * @param {string} lang - 'fr-FR' ou 'ar-MA' ou 'ar-SA'
 */
export function getBestVoice(lang) {
  if (typeof window === 'undefined') return null
  const voices = window.speechSynthesis.getVoices()

  // Priorité : voix exacte → voix même langue → première voix
  return (
    voices.find(v => v.lang === lang) ||
    voices.find(v => v.lang.startsWith(lang.split('-')[0])) ||
    voices[0] ||
    null
  )
}

/**
 * Lit un texte à voix haute
 * @param {string} text - Texte à lire
 * @param {object} options - { lang, rate, pitch, onBoundary, onEnd }
 * @returns {SpeechSynthesisUtterance} - Pour pouvoir annuler
 */
export function speak(text, options = {}) {
  if (typeof window === 'undefined') return null
  window.speechSynthesis.cancel() // Annule la lecture en cours

  const {
    lang = 'fr-FR',
    rate = 0.85,    // Plus lent que normal pour les enfants dyslexiques
    pitch = 1,
    onBoundary = null,
    onEnd = null,
    onStart = null,
  } = options

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  utterance.rate = rate
  utterance.pitch = pitch

  // Essaie de charger la bonne voix
  // Les voix se chargent de manière asynchrone dans certains navigateurs
  const trySetVoice = () => {
    const voice = getBestVoice(lang)
    if (voice) utterance.voice = voice
  }
  

  if (window.speechSynthesis.getVoices().length > 0) {
    trySetVoice()
  } else {
    window.speechSynthesis.onvoiceschanged = trySetVoice
  }

  // Événement déclenché à chaque mot → permet le surlignage karaoké
  // Doc : https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/boundary_event
  if (onBoundary) {
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        onBoundary(event.charIndex, event.charLength)
      }
    }
  }

  if (onStart) utterance.onstart = onStart
  if (onEnd)   utterance.onend   = onEnd

  window.speechSynthesis.speak(utterance)
  return utterance
}

/**
 * Arrête la lecture en cours
 */
export function stopSpeech() {
  if (typeof window === 'undefined') return
  window.speechSynthesis.cancel()
}

/**
 * Vérifie si Web Speech API est disponible
 */
export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/**
 * Retourne les langues disponibles dans le navigateur
 */
export function getAvailableLanguages() {
  if (typeof window === 'undefined') return []
  return [...new Set(
    window.speechSynthesis.getVoices().map(v => v.lang)
  )]
}