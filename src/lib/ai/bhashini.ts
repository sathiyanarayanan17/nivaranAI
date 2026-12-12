/**
 * Bhashini API Integration
 * India's national AI translation and speech platform
 * Docs: https://bhashini.gov.in/ulca/web/api-integration
 */

const BHASHINI_BASE = 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline'

interface BhashiniTask {
  taskType: string
  config: Record<string, unknown>
}

interface BhashiniPipelineRequest {
  pipelineTasks: BhashiniTask[]
  inputData: {
    input?: Array<{ source: string }>
    audio?: Array<{ audioContent: string }>
  }
}

async function callBhashiniPipeline(payload: BhashiniPipelineRequest): Promise<unknown> {
  const apiKey = process.env.BHASHINI_API_KEY
  const userId = process.env.BHASHINI_USER_ID

  if (!apiKey || !userId) {
    throw new Error('Bhashini credentials not configured')
  }

  const response = await fetch(BHASHINI_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      userID: userId,
      ulcaApiKey: apiKey,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Bhashini API error: ${response.status} - ${error}`)
  }

  return response.json()
}

/**
 * Detect the language of a given text string.
 * Returns ISO 639-1 language code (hi, or, te, ta, bn, en, etc.)
 * Falls back to 'hi' if detection fails (most common Indian language in grievances)
 */
export async function detectLanguage(text: string): Promise<string> {
  // Simple heuristic detection based on Unicode ranges before calling API
  const hindiRange = /[\u0900-\u097F]/
  const odiaRange = /[\u0B00-\u0B7F]/
  const teluguRange = /[\u0C00-\u0C7F]/
  const tamilRange = /[\u0B80-\u0BFF]/
  const bengaliRange = /[\u0980-\u09FF]/
  const gujaratiRange = /[\u0A80-\u0AFF]/
  const kannadaRange = /[\u0C80-\u0CFF]/
  const malayalamRange = /[\u0D00-\u0D7F]/
  const punjabiRange = /[\u0A00-\u0A7F]/

  if (odiaRange.test(text)) return 'or'
  if (teluguRange.test(text)) return 'te'
  if (tamilRange.test(text)) return 'ta'
  if (bengaliRange.test(text)) return 'bn'
  if (gujaratiRange.test(text)) return 'gu'
  if (kannadaRange.test(text)) return 'kn'
  if (malayalamRange.test(text)) return 'ml'
  if (punjabiRange.test(text)) return 'pa'
  if (hindiRange.test(text)) return 'hi'

  // If ASCII, assume English
  if (/^[\x00-\x7F]*$/.test(text)) return 'en'

  // Default fallback
  return 'hi'
}

/**
 * Translate text from any Indian language to English using Bhashini.
 * Falls back to returning original text if translation fails.
 */
export async function translateToEnglish(text: string, sourceLang: string): Promise<string> {
  if (sourceLang === 'en') return text

  try {
    const payload: BhashiniPipelineRequest = {
      pipelineTasks: [
        {
          taskType: 'translation',
          config: {
            language: {
              sourceLanguage: sourceLang,
              targetLanguage: 'en',
            },
            serviceId: '', // Bhashini will auto-select best model
          },
        },
      ],
      inputData: {
        input: [{ source: text }],
      },
    }

    const result = await callBhashiniPipeline(payload) as {
      pipelineResponse: Array<{
        output: Array<{ target: string }>
      }>
    }

    const translated = result?.pipelineResponse?.[0]?.output?.[0]?.target
    if (!translated) throw new Error('Empty translation response')

    return translated
  } catch (error) {
    console.warn(`Bhashini translation failed for lang ${sourceLang}, using original text:`, error)
    return text // graceful fallback
  }
}

/**
 * Transcribe audio to text using Bhashini ASR (Automatic Speech Recognition).
 * audioBase64: base64-encoded audio (WAV or MP3)
 * language: source language code
 */
export async function transcribeAudio(audioBase64: string, language: string): Promise<string> {
  try {
    const payload: BhashiniPipelineRequest = {
      pipelineTasks: [
        {
          taskType: 'asr',
          config: {
            language: {
              sourceLanguage: language,
            },
            serviceId: '',
            audioFormat: 'wav',
            samplingRate: 16000,
          },
        },
      ],
      inputData: {
        audio: [{ audioContent: audioBase64 }],
      },
    }

    const result = await callBhashiniPipeline(payload) as {
      pipelineResponse: Array<{
        output: Array<{ source: string }>
      }>
    }

    const transcribed = result?.pipelineResponse?.[0]?.output?.[0]?.source
    if (!transcribed) throw new Error('Empty ASR response')

    return transcribed
  } catch (error) {
    console.error('Bhashini ASR failed:', error)
    throw new Error('Audio transcription failed. Please try typing your complaint.')
  }
}

/**
 * Full voice pipeline: audio → transcription → translation to English
 */
export async function processVoiceInput(
  audioBase64: string,
  language: string
): Promise<{ originalText: string; translatedText: string; language: string }> {
  const originalText = await transcribeAudio(audioBase64, language)
  const translatedText = await translateToEnglish(originalText, language)
  return { originalText, translatedText, language }
}
