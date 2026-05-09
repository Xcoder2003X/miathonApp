/**
 * /api/analyze/route.js
 * Reçoit une image base64 → Claude Vision extrait le texte → retourne texte + syllabes
 *
 * Doc Anthropic Vision : https://docs.anthropic.com/en/docs/vision
 * Doc Next.js Route Handlers : https://nextjs.org/docs/app/building-your-application/routing/route-handlers
 */

import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(request) {
  try {
    const { imageBase64, mediaType } = await request.json()

    if (!imageBase64) {
      return Response.json({ error: 'Image manquante' }, { status: 400 })
    }

    // ── Appel Claude API avec Vision ─────────────────────────────────────
    // On envoie l'image + un prompt structuré pour obtenir du JSON propre
    const response = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: [
            {
              // Bloc image encodé en base64
              // Doc : https://docs.anthropic.com/en/docs/vision#base64-encoded-images
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType || 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: `Tu es un assistant spécialisé pour aider les enfants dyslexiques marocains.

Analyse cette image d'une page de manuel scolaire marocain.

Fais exactement ceci :
1. Extrait tout le texte visible (arabe classique ou français selon ce que tu vois)
2. Détecte la langue principale : "fr" ou "ar"
3. Découpe chaque mot en syllabes (pour le français uniquement — pour l'arabe, garde les mots entiers)

Réponds UNIQUEMENT avec ce JSON, sans aucun texte autour, sans backticks :
{
  "language": "fr" ou "ar",
  "rawText": "texte complet extrait",
  "sentences": [
    {
      "text": "phrase complète",
      "words": [
        { "word": "Le", "syllables": ["Le"] },
        { "word": "chat", "syllables": ["chat"] },
        { "word": "man-ge", "syllables": ["man", "ge"] }
      ]
    }
  ]
}

Règles de découpage syllabique français :
- Chaque voyelle (a,e,i,o,u,y et versions accentuées) forme le noyau d'une syllabe
- Ex: "manger" → ["man","ger"], "chapeau" → ["cha","peau"], "table" → ["ta","ble"]
- Les groupes de voyelles comme "eau", "ai", "ou" restent ensemble
- Minimum 1 syllabe par mot`,
            },
          ],
        },
      ],
    })

    // ── Parse la réponse JSON de Claude ──────────────────────────────────
    const rawContent = response.content[0].text.trim()

    let parsed
    try {
      parsed = JSON.parse(rawContent)
    } catch {
      // Claude a parfois des backticks — on les nettoie
      const cleaned = rawContent
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim()
      parsed = JSON.parse(cleaned)
    }

    return Response.json({
      success: true,
      language: parsed.language,
      rawText: parsed.rawText,
      sentences: parsed.sentences,
    })

  } catch (error) {
    console.error('[/api/analyze] Erreur:', error)

    // Message d'erreur utile pour le développement
    return Response.json(
      { error: 'Erreur lors de l\'analyse. Vérifie ta clé API Anthropic.' },
      { status: 500 }
    )
  }
}