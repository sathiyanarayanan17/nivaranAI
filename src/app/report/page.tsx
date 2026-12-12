'use client'

import { useState, useCallback, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import {
  Mic,
  MicOff,
  Camera,
  Upload,
  MapPin,
  Send,
  Loader2,
  CheckCircle,
  X,
  ArrowLeft,
} from 'lucide-react'
import Link from 'next/link'
import { SUPPORTED_LANGUAGES, CATEGORY_LABELS } from '@/lib/constants'
import Image from 'next/image'

type Step = 'input' | 'confirm' | 'submitted'

interface SubmitResult {
  success: boolean
  action: 'MERGED' | 'CREATED'
  incidentId: string
  aiResult: {
    detectedLanguage: string
    category: string
    severity: string
    confidence: number
    nearbyFound: number
  }
}

export default function ReportPage() {
  const [step, setStep] = useState<Step>('input')
  const [text, setText] = useState('')
  const [language, setLanguage] = useState('auto')
  const [photos, setPhotos] = useState<File[]>([])
  const [photoUrls, setPhotoUrls] = useState<string[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [address, setAddress] = useState('')
  const [isLocating, setIsLocating] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<SubmitResult | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  // Dropzone for photos
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = [...photos, ...acceptedFiles].slice(0, 5)
    setPhotos(newFiles)
    const previews = newFiles.map((f) => URL.createObjectURL(f))
    setPhotoUrls(previews)
  }, [photos])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 5,
  })

  // Get GPS location
  const getLocation = () => {
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setLocation({ lat: latitude, lng: longitude })

        // Reverse geocode using Nominatim (OpenStreetMap)
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          )
          const data = await res.json()
          setAddress(data.display_name ?? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        } catch {
          setAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        }
        setIsLocating(false)
        toast.success('Location captured')
      },
      (error) => {
        setIsLocating(false)
        toast.error('Could not get location. Please enable GPS.')
      }
    )
  }

  // Voice recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        const reader = new FileReader()
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1]
          // Store for submission — for now show placeholder
          setText('[Voice recording captured — will be transcribed on submit]')
          toast.success('Voice recorded successfully')
        }
        reader.readAsDataURL(audioBlob)
        stream.getTracks().forEach((t) => t.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      toast('Recording... tap again to stop', { icon: '🎤' })
    } catch {
      toast.error('Microphone access denied')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }

  // Upload photos and submit
  const handleSubmit = async () => {
    if (!text.trim()) {
      toast.error('Please describe the problem')
      return
    }
    if (!location) {
      toast.error('Please capture your location first')
      return
    }

    setIsSubmitting(true)

    try {
      // Upload photos first
      let uploadedUrls: string[] = []
      if (photos.length > 0) {
        const formData = new FormData()
        photos.forEach((p) => formData.append('files', p))
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        const uploadData = await uploadRes.json()
        uploadedUrls = uploadData.urls ?? []
      }

      // Submit report
      const res = await fetch('/api/reports/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          language: language === 'auto' ? undefined : language,
          imageUrls: uploadedUrls,
          lat: location.lat,
          lng: location.lng,
          address,
          city: 'Bhubaneswar', // In production: extract from reverse geocode
          state: 'Odisha',
          userId: 'demo-user-1', // In production: from auth session
        }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error ?? 'Submission failed')

      setResult(data)
      setStep('submitted')
      toast.success(
        data.action === 'MERGED'
          ? `Added to existing incident (${data.aiResult.nearbyFound} nearby reports found)`
          : 'New incident created successfully'
      )
    } catch (error) {
      toast.error((error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (step === 'submitted' && result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="card text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {result.action === 'MERGED' ? 'Added to Community Incident' : 'New Incident Created'}
            </h2>

            <p className="text-gray-600 mb-6">
              {result.action === 'MERGED'
                ? `Your report was merged with ${result.aiResult.nearbyFound} nearby reports. The community issue is now stronger and harder to ignore.`
                : 'Your complaint has been recorded and routed to the responsible department.'}
            </p>

            <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Incident ID</span>
                <span className="font-mono font-medium text-gray-900 text-xs">
                  {result.incidentId.slice(-8).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Category</span>
                <span className="font-medium text-gray-900">{result.aiResult.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Severity</span>
                <span className="font-medium text-gray-900">{result.aiResult.severity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Language Detected</span>
                <span className="font-medium text-gray-900">
                  {SUPPORTED_LANGUAGES.find((l) => l.code === result.aiResult.detectedLanguage)?.name ??
                    result.aiResult.detectedLanguage}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <Link
                href={`/incidents/${result.incidentId}`}
                className="flex-1 btn-primary text-center text-sm"
              >
                Track This Incident
              </Link>
              <Link href="/" className="flex-1 btn-secondary text-center text-sm">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-gray-500 hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-bold text-gray-900">Report a Problem</h1>
            <p className="text-xs text-gray-500">Describe the civic issue in your area</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Language selector */}
        <div className="card">
          <label className="label">Language / भाषा / ଭାଷା</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input"
          >
            <option value="auto">Auto-detect</option>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name} ({lang.script})
              </option>
            ))}
          </select>
        </div>

        {/* Voice or Text input */}
        <div className="card">
          <label className="label">Describe the Problem</label>

          <div className="flex gap-2 mb-3">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isRecording
                  ? 'bg-red-100 text-red-700 border border-red-200 animate-pulse'
                  : 'bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="w-4 h-4" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Voice Input
                </>
              )}
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Describe the issue... e.g. 'नाली बंद है और पानी भर गया है' or 'The drain near the bus stand is blocked and causing flooding'"
            rows={4}
            className="input resize-none"
          />

          <p className="text-xs text-gray-400 mt-2">
            Write in any Indian language or English. AI will translate automatically.
          </p>
        </div>

        {/* Photo upload */}
        <div className="card">
          <label className="label">
            <Camera className="w-4 h-4 inline mr-1" />
            Photos (optional, up to 5)
          </label>

          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              isDragActive
                ? 'border-primary-400 bg-primary-50'
                : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">
              {isDragActive ? 'Drop photos here' : 'Tap to upload or drag photos'}
            </p>
            <p className="text-xs text-gray-400 mt-1">JPG, PNG up to 5MB each</p>
          </div>

          {photoUrls.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {photoUrls.map((url, i) => (
                <div key={i} className="relative">
                  <img
                    src={url}
                    alt={`Photo ${i + 1}`}
                    className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                  />
                  <button
                    onClick={() => {
                      const newPhotos = photos.filter((_, idx) => idx !== i)
                      const newUrls = photoUrls.filter((_, idx) => idx !== i)
                      setPhotos(newPhotos)
                      setPhotoUrls(newUrls)
                    }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Location */}
        <div className="card">
          <label className="label">
            <MapPin className="w-4 h-4 inline mr-1" />
            Location
          </label>

          <button
            onClick={getLocation}
            disabled={isLocating}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed text-sm font-medium transition-all ${
              location
                ? 'border-green-300 bg-green-50 text-green-700'
                : 'border-gray-200 hover:border-primary-300 text-gray-600 hover:text-primary-700'
            }`}
          >
            {isLocating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Getting location...
              </>
            ) : location ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Location captured
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4" />
                Tap to capture GPS location
              </>
            )}
          </button>

          {address && (
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">{address}</p>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !text.trim() || !location}
          className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing with AI...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Submit Report
            </>
          )}
        </button>

        <p className="text-center text-xs text-gray-400 pb-8">
          Your data is protected. Phone number and location are only used to route your complaint.
        </p>
      </div>
    </div>
  )
}
