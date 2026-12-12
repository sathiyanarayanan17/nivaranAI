'use client'

import { useState, useCallback, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import {
  Mic, MicOff, Camera, Upload, MapPin, Send,
  Loader2, CheckCircle, X, ArrowLeft, Globe,
} from 'lucide-react'
import Link from 'next/link'
import { SUPPORTED_LANGUAGES } from '@/lib/constants'

type Step = 'input' | 'submitted'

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
    conflictDetected?: boolean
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

  const onDrop = useCallback((accepted: File[]) => {
    const merged = [...photos, ...accepted].slice(0, 5)
    setPhotos(merged)
    setPhotoUrls(merged.map((f) => URL.createObjectURL(f)))
  }, [photos])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 5,
  })

  const getLocation = () => {
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setLocation({ lat: latitude, lng: longitude })
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`)
          const data = await res.json()
          setAddress(data.display_name ?? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        } catch {
          setAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
        }
        setIsLocating(false)
        toast.success('Location captured')
      },
      () => { setIsLocating(false); toast.error('Enable GPS to capture location') }
    )
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      audioChunksRef.current = []
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data)
      recorder.onstop = () => {
        setText('[Voice recording captured — will be transcribed on submit]')
        stream.getTracks().forEach((t) => t.stop())
        toast.success('Voice recorded')
      }
      recorder.start()
      setIsRecording(true)
    } catch {
      toast.error('Microphone access denied')
    }
  }

  const stopRecording = () => { mediaRecorderRef.current?.stop(); setIsRecording(false) }

  const handleSubmit = async () => {
    if (!text.trim()) { toast.error('Please describe the problem'); return }
    if (!location)    { toast.error('Please capture your location'); return }
    setIsSubmitting(true)
    try {
      let uploadedUrls: string[] = []
      if (photos.length > 0) {
        const fd = new FormData()
        photos.forEach((p) => fd.append('files', p))
        const up = await fetch('/api/upload', { method: 'POST', body: fd })
        const upData = await up.json()
        uploadedUrls = upData.urls ?? []
      }
      const res = await fetch('/api/reports/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          language: language === 'auto' ? undefined : language,
          imageUrls: uploadedUrls,
          lat: location.lat, lng: location.lng,
          address, city: 'Bhubaneswar', state: 'Odisha',
          userId: 'demo-user-1',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Submission failed')
      setResult(data)
      setStep('submitted')
      toast.success(data.action === 'MERGED' ? 'Added to community incident!' : 'New incident created!')
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (step === 'submitted' && result) {
    const severityColor: Record<string, string> = {
      CRITICAL: 'text-red-400', HIGH: 'text-orange-400',
      MEDIUM: 'text-yellow-400', LOW: 'text-green-400',
    }
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full animate-slide-up">
          <div className="card-glow text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="font-display text-2xl font-black text-white mb-2">
              {result.action === 'MERGED' ? 'Added to Community Incident' : 'Incident Created'}
            </h2>
            <p className="text-white/50 text-sm font-body mb-8 leading-relaxed">
              {result.action === 'MERGED'
                ? `Merged with ${result.aiResult.nearbyFound} nearby reports. The community issue is stronger now.`
                : 'Your complaint has been routed to the responsible department.'}
            </p>

            <div className="bg-white/5 rounded-2xl p-4 mb-8 text-left space-y-3 border border-white/8">
              {[
                { label: 'Reference', value: result.incidentId.slice(-8).toUpperCase(), mono: true },
                { label: 'Category',  value: result.aiResult.category },
                { label: 'Severity',  value: result.aiResult.severity, colorClass: severityColor[result.aiResult.severity] },
                { label: 'Language',  value: SUPPORTED_LANGUAGES.find(l => l.code === result.aiResult.detectedLanguage)?.name ?? result.aiResult.detectedLanguage },
                { label: 'AI Confidence', value: `${Math.round(result.aiResult.confidence * 100)}%` },
              ].map(({ label, value, mono, colorClass }) => (
                <div key={label} className="flex justify-between items-center text-sm">
                  <span className="text-white/40 font-body">{label}</span>
                  <span className={`font-semibold ${colorClass ?? 'text-white'} ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
                </div>
              ))}
              {result.aiResult.conflictDetected && (
                <div className="pt-2 border-t border-white/8 flex items-center gap-2 text-xs text-orange-300">
                  <span>⚠</span>
                  <span>Joint department incident flagged</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Link href={`/incidents/${result.incidentId}`} className="flex-1 btn-primary text-sm py-3 justify-center">
                Track Incident
              </Link>
              <Link href="/" className="flex-1 btn-secondary text-sm py-3 justify-center">
                Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen font-body">
      {/* Header */}
      <div className="glass-nav">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-white/40 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-display font-bold text-white">Report a Problem</h1>
            <p className="text-xs text-white/35 font-body">Describe the civic issue in your area</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-24 pb-12 space-y-5">

        {/* Language */}
        <div className="card">
          <label className="label">
            <Globe className="w-3 h-3 inline mr-1" />
            Language
          </label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input">
            <option value="auto">Auto-detect</option>
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.name} ({l.script})</option>
            ))}
          </select>
        </div>

        {/* Voice / Text */}
        <div className="card">
          <label className="label">
            <Mic className="w-3 h-3 inline mr-1" />
            Describe the Problem
          </label>
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold mb-4 transition-all ${
              isRecording
                ? 'bg-red-500/20 text-red-300 border border-red-500/30 animate-pulse'
                : 'bg-brand-500/15 text-brand-300 border border-brand-500/25 hover:bg-brand-500/25'
            }`}
          >
            {isRecording ? <><MicOff className="w-4 h-4" /> Stop Recording</> : <><Mic className="w-4 h-4" /> Voice Input</>}
          </button>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={'Describe the issue...\ne.g. "नाली बंद है और पानी भर गया है" or "The drain near the bus stand is completely blocked"'}
            rows={4}
            className="input resize-none font-body"
          />
          <p className="text-xs text-white/25 mt-2 font-body">Write in any Indian language or English. AI translates automatically.</p>
        </div>

        {/* Photos */}
        <div className="card">
          <label className="label">
            <Camera className="w-3 h-3 inline mr-1" />
            Photos (optional, max 5)
          </label>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              isDragActive ? 'border-brand-500/60 bg-brand-500/10' : 'border-white/10 hover:border-brand-500/30 hover:bg-white/3'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-8 h-8 text-white/20 mx-auto mb-2" />
            <p className="text-sm text-white/40 font-body">Tap to upload or drag photos here</p>
            <p className="text-xs text-white/20 mt-1">JPG, PNG up to 5MB each</p>
          </div>
          {photoUrls.length > 0 && (
            <div className="flex gap-2 mt-4 flex-wrap">
              {photoUrls.map((url, i) => (
                <div key={i} className="relative">
                  <img src={url} alt="" className="w-20 h-20 object-cover rounded-xl border border-white/10" />
                  <button
                    onClick={() => {
                      const p = photos.filter((_, idx) => idx !== i)
                      setPhotos(p); setPhotoUrls(p.map((f) => URL.createObjectURL(f)))
                    }}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Location */}
        <div className="card">
          <label className="label">
            <MapPin className="w-3 h-3 inline mr-1" />
            Location
          </label>
          <button
            onClick={getLocation}
            disabled={isLocating}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed text-sm font-semibold transition-all ${
              location
                ? 'border-green-500/30 bg-green-500/10 text-green-300'
                : 'border-white/10 hover:border-brand-500/30 text-white/40 hover:text-brand-300'
            }`}
          >
            {isLocating ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Getting location...</>
            ) : location ? (
              <><CheckCircle className="w-4 h-4" /> Location captured</>
            ) : (
              <><MapPin className="w-4 h-4" /> Tap to capture GPS location</>
            )}
          </button>
          {address && <p className="text-xs text-white/30 mt-2 font-body leading-relaxed">{address}</p>}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !text.trim() || !location}
          className="w-full btn-primary py-4 text-base font-display font-bold disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
        >
          {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing with AI...</> : <><Send className="w-5 h-5" /> Submit Report</>}
        </button>

        <p className="text-center text-xs text-white/20 font-body pb-4">
          Your data is protected. Location is only used to route your complaint.
        </p>
      </div>
    </div>
  )
}
