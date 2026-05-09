/**
 * syllabize.js
 * Découpe un texte en syllabes pour l'affichage coloré
 *
 * Supporte : Français + Arabe
 * Approche : règles phonologiques simplifiées (suffisant pour démo Miathon)
 *
 * Doc référence :
 * - Règles syllabiques français : https://www.speechpathology.com/slp-ceus/course/french-syllabification
 * - String.prototype manipulation : https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String
 */

// ── Détection de langue ─────────────────────────────────────────────────────
export function detectLanguage(text) {
  // Regex pour détecter caractères arabes
  const arabicPattern = /[\u0600-\u06FF]/
  if (arabicPattern.test(text)) return 'ar'
  return 'fr'
}

// ── Découpage français en syllabes ──────────────────────────────────────────
/**
 * Algorithme simplifié basé sur les règles CV (Consonne-Voyelle)
 * Ex: "man-ger", "cha-peau", "ta-ble"
 */
function syllabizeFrench(word) {
  const vowels = 'aeiouyàâäéèêëîïôùûüœæ'
  const lower = word.toLowerCase()
  const syllables = []
  let current = ''

  for (let i = 0; i < word.length; i++) {
    current += word[i]
    const ch = lower[i]
    const isVowel = vowels.includes(ch)
    const nextCh = lower[i + 1]
    const nextIsVowel = nextCh && vowels.includes(nextCh)
    const nextNextCh = lower[i + 2]

    if (isVowel) {
      // Après voyelle : on coupe si consonne suivie d'une voyelle
      if (nextCh && !nextIsVowel && nextNextCh && vowels.includes(nextNextCh)) {
        syllables.push(current)
        current = ''
      }
      // Voyelle directement suivie d'une autre voyelle → on garde ensemble (ex: "eau")
    }
  }

  if (current) syllables.push(current)
  return syllables.length > 0 ? syllables : [word]
}

// ── Découpage arabe (mots atomiques) ───────────────────────────────────────
/**
 * Pour l'arabe, le découpage syllabique est complexe (CVC, CV, etc.)
 * Pour le prototype Miathon, on traite chaque mot comme une unité colorée
 * Amélioration possible v2 : algorithme morphologique arabe
 */
function syllabizeArabic(word) {
  // Pour l'arabe, on colore par mot entier (suffisant pour la démo)
  return [word]
}

// ── Fonction principale ─────────────────────────────────────────────────────
/**
 * Transforme un texte en tableau de tokens avec info syllabe et couleur
 *
 * Retourne :
 * [
 *   { type: 'word', syllables: ['Le'], color: 'a' },
 *   { type: 'word', syllables: ['chat'], color: 'b' },
 *   { type: 'space' },
 *   { type: 'word', syllables: ['boit'], color: 'a' },
 *   ...
 * ]
 */
export function tokenize(text) {
  if (!text) return []

  const lang = detectLanguage(text)
  const tokens = []
  let colorIndex = 0 // alterne 0='a' et 1='b'

  // Sépare mots, espaces, ponctuation
  // Regex : capture mots arabes/français et ponctuation séparément
  const wordPattern = /[\u0600-\u06FF]+|[a-zA-ZÀ-ÿœæ]+|[^\s\w]|\s+/g
  const parts = text.match(wordPattern) || []

  for (const part of parts) {
    // Espace ou retour à la ligne
    if (/^\s+$/.test(part)) {
      tokens.push({ type: 'space', value: part })
      continue
    }
    // Ponctuation
    if (/^[^\w\u0600-\u06FF]+$/.test(part)) {
      tokens.push({ type: 'punct', value: part })
      continue
    }
    // Mot
    const syllables = lang === 'ar'
      ? syllabizeArabic(part)
      : syllabizeFrench(part)

    tokens.push({
      type: 'word',
      syllables,
      color: colorIndex % 2 === 0 ? 'a' : 'b',
      raw: part,
    })
    colorIndex++
  }

  return tokens
}

/**
 * Retourne tous les tokens "syllabe" aplatis pour la lecture karaoké
 * Chaque item = { text, tokenIndex, sylIndex, globalIndex }
 */
export function flattenSyllables(tokens) {
  const flat = []
  let globalIndex = 0

  tokens.forEach((token, tokenIndex) => {
    if (token.type !== 'word') return
    token.syllables.forEach((syl, sylIndex) => {
      flat.push({
        text: syl,
        tokenIndex,
        sylIndex,
        globalIndex: globalIndex++,
        color: token.color,
      })
    })
  })

  return flat
}