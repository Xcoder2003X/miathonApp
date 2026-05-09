/**
 * /api/explain/route.js
 * Reçoit un texte → Claude l'explique en darija marocaine simple
 *
 * Doc Anthropic Messages : https://docs.anthropic.com/en/api/messages
 */

import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(request) {
  try {
    const { text, language } = await request.json()

    if (!text) {
      return Response.json({ error: 'Texte manquant' }, { status: 400 })
    }

    const response = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: `Tu es un ami bienveillant qui aide un enfant marocain de 8-10 ans à comprendre ce qu'il lit.

Le texte à expliquer est en ${language === 'ar' ? 'arabe classique' : 'français'} :
"${text}"

Explique ce texte en darija marocaine simple et chaleureuse, comme si tu parlais à un enfant.
- Utilise des mots simples que les enfants comprennent
- Sois court (3-4 phrases maximum)
- Commence par "Walo, hada ma3nahou..." ou "Ewa, had ljomla katgoul..."
- Utilise des exemples de la vie quotidienne marocaine si possible

Réponds UNIQUEMENT avec l'explication en darija, sans aucun autre texte.`,
        },
      ],
    })

    return Response.json({
      success: true,
      explanation: response.content[0].text.trim(),
    })

  } catch (error) {
    console.error('[/api/explain] Erreur:', error)
    return Response.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}