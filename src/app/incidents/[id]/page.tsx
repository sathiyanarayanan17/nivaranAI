'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  MapPin,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  Camera,
  MessageSquare,
  Loader2,
  Bot,
  Zap,
  RotateCcw,
  TrendingUp,
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { CATEGORY_LABELS, SEVERITY_COLORS, STATUS_COLORS } from '@/lib/constants'
import toast from 'react-hot-toast'

const ACTION_LABELS: Record<string, string> = {
  INCIDENT_CREATED: 'Incident created',
  REPORT_MERGED: 'Community report added',
  STATUS_UPDATED: 'Status updated by officer',
  DISPUTE_FILED: 'Dispute filed',
  CITIZEN_VERIFIED_RESOLUTION: 'Citizen verified resolution',
  CITIZEN_REJECTED_RESOLUTION: 'Citizen rejected resolution',
  AUTO_ESCALATED: '⚡ Auto-escalated by AI agent',
  CHRONIC_FAILURE_DETECTED: '🔁 Flagged as recurring issue',
  BRIEFING_GENERATED: 'AI briefing generated',
  INCIDENT_AUTO_CLOSED: 'Incident auto-closed after verifications',
}

export default function IncidentDetailPage() {
  const params = useParams()
  const [incident, setIncident] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [disputing, setDisputing] = useState(false)
  const [disputeReason, setDisputeReason] = useState('')
  const [showDisputeForm, setShowDisputeForm] = useState(false)
  const [briefing, setBriefing] = useState<string | null>(null)
  const [loadingBriefing, setLoadingBriefing] = useState(false)
  const [isOfficerView, setIsOfficerView] = useState(false)

  useEffect(() => {
    fetchIncident()
  }, [params.id])

  const fetchIncident = async () => {
    try {
      const res = await fetch(`/api/incidents/${params.id}`)
      const data = await res.json()
      setIncident(data.incident)
    } catch {
      toast.error('Failed to load incident')
    } finally {
      setLoading(false)
    }
  }

  const fetchBriefing = async () => {
    setLoadingBriefing(true)
    try {
      const res = await fetch(`/api/incidents/${params.id}/briefing`)
      const data = await res.json()
      setBriefing(data.briefing)
    } catch {
      toast.error('Failed to generate briefing')
    } finally {
      setLoadingBriefing(false)
    }
  }

  const handleVerify = async (verified: boolean) => {
    setVerifying(true)
    try {
      const res = await fetch(`/api/incidents/${params.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified, userId: 'demo-user-1' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(data.message)
      fetchIncident()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setVerifying(false)
    }
  }

  const handleDispute = async () => {
    if (!disputeReason.trim()) {
      toast.error('Please explain why you are disputing this resolution')
      return
    }
    setDisputing(true)
    try {
      const res = await fetch(`/api/incidents/${params.id}/dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: disputeReason, reportedById: 'demo-user-1' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(data.message)
      setShowDisputeForm(false)
      fetchIncident()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setDisputing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (!incident) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Incident not found</p>
          <Link href="/incidents" className="btn-primary mt-4 inline-block">Back to Incidents</Link>
        </div>
      </div>
    )
  }

  // Check if this was auto-escalated or flagged as chronic
  const isAutoEscalated = incident.auditLogs?.some((l: any) => l.action === 'AUTO_ESCALATED')
  const isChronic = incident.auditLogs?.some((l: any) => l.action === 'CHRONIC_FAILURE_DETECTED')
  const aiConfidence = incident.auditLogs?.find((l: any) => l.action === 'INCIDENT_CREATED')?.metadata?.aiConfidence

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/incidents" className="text-gray-500 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="font-bold text-gray-900 truncate">{incident.title}</h1>
          </div>
          <button
            onClick={() => setIsOfficerView(!isOfficerView)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
              isOfficerView ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {isOfficerView ? '👮 Officer View' : 'Switch to Officer View'}
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">

        {/* AI flags */}
        {isAutoEscalated && (
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-center gap-3">
            <Zap className="w-5 h-5 text-purple-600 flex-shrink-0" />
            <div>
              <span className="font-semibold text-purple-900 text-sm">Auto-escalated by AI Agent</span>
              <p className="text-xs text-purple-700 mt-0.5">
                No officer responded within 48 hours. Severity upgraded to CRITICAL automatically.
              </p>
            </div>
          </div>
        )}

        {isChronic && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <div>
              <span className="font-semibold text-orange-900 text-sm">Recurring Infrastructure Failure</span>
              <p className="text-xs text-orange-700 mt-0.5">
                This location has had the same issue reported multiple times. Routed to senior officer.
              </p>
            </div>
          </div>
        )}

        {/* Status card */}
        <div className="card">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className={`badge ${SEVERITY_COLORS[incident.severity] ?? 'bg-gray-100 text-gray-800'}`}>
                  {incident.severity}
                </span>
                <span className={`badge ${STATUS_COLORS[incident.status] ?? 'bg-gray-100 text-gray-800'}`}>
                  {incident.status.replace('_', ' ')}
                </span>
                <span className="text-sm text-gray-500">
                  {CATEGORY_LABELS[incident.category] ?? incident.category}
                </span>
                {/* AI Confidence badge */}
                {aiConfidence && (
                  <span className={`badge ${
                    aiConfidence >= 0.8 ? 'bg-green-100 text-green-700'
                    : aiConfidence >= 0.6 ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700'
                  }`}>
                    <Bot className="w-3 h-3 mr-1 inline" />
                    {aiConfidence < 0.7 ? 'AI uncertain — review' : `AI ${Math.round(aiConfidence * 100)}% confident`}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                {incident.address}
              </div>
            </div>

            <div className="text-center bg-primary-50 rounded-xl p-3 flex-shrink-0">
              <div className="text-3xl font-bold text-primary-600">{incident.reportCount}</div>
              <div className="text-xs text-primary-500">community reports</div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-50 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Department</span>
              <p className="font-medium text-gray-900 mt-0.5">{incident.department?.name ?? 'Routing...'}</p>
            </div>
            <div>
              <span className="text-gray-500">Reported</span>
              <p className="font-medium text-gray-900 mt-0.5">
                {formatDistanceToNow(new Date(incident.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
        </div>

        {/* AI Officer Briefing (officer view only) */}
        {isOfficerView && (
          <div className="card border border-primary-100">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Bot className="w-4 h-4 text-primary-600" />
                AI Officer Briefing
              </h2>
              {!briefing && (
                <button
                  onClick={fetchBriefing}
                  disabled={loadingBriefing}
                  className="text-xs bg-primary-600 text-white px-3 py-1.5 rounded-lg font-medium disabled:opacity-50"
                >
                  {loadingBriefing ? (
                    <Loader2 className="w-3 h-3 animate-spin inline" />
                  ) : 'Generate Briefing'}
                </button>
              )}
            </div>

            {briefing ? (
              <div className="bg-primary-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed">
                {briefing}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                Click "Generate Briefing" for an AI-summarised action brief based on all community reports.
              </p>
            )}
          </div>
        )}

        {/* Evidence photos */}
        {incident.evidencePhotos?.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Evidence ({incident.evidencePhotos.length} photos from community)
            </h2>
            <div className="flex gap-2 flex-wrap">
              {incident.evidencePhotos.map((url: string, i: number) => (
                <img key={i} src={url} alt={`Evidence ${i + 1}`}
                  className="w-24 h-24 object-cover rounded-lg border border-gray-200" />
              ))}
            </div>
          </div>
        )}

        {/* Citizen verification (shown when RESOLVED) */}
        {incident.status === 'RESOLVED' && (
          <div className="card border-2 border-green-200 bg-green-50">
            <h2 className="font-semibold text-gray-900 mb-1">Is this issue actually resolved?</h2>
            <p className="text-sm text-gray-600 mb-4">
              The department has marked this resolved. Please visit the site and confirm.
              Fake closures are automatically re-opened.
            </p>
            {!showDisputeForm ? (
              <div className="flex gap-3">
                <button onClick={() => handleVerify(true)} disabled={verifying}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50">
                  <ThumbsUp className="w-4 h-4" /> Yes, it's fixed
                </button>
                <button onClick={() => setShowDisputeForm(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors">
                  <ThumbsDown className="w-4 h-4" /> Still not fixed
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <textarea value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="Explain why the issue is not resolved..." rows={3} className="input resize-none" />
                <div className="flex gap-2">
                  <button onClick={handleDispute} disabled={disputing} className="flex-1 btn-danger text-sm">
                    {disputing ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'File Dispute'}
                  </button>
                  <button onClick={() => setShowDisputeForm(false)} className="flex-1 btn-secondary text-sm">Cancel</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Audit Trail */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Audit Trail
            <span className="text-xs text-gray-400 font-normal">(visible to citizens and officers)</span>
          </h2>
          <div className="space-y-3">
            {incident.auditLogs?.length === 0 ? (
              <p className="text-sm text-gray-500">No activity yet.</p>
            ) : (
              incident.auditLogs?.map((log: any) => (
                <div key={log.id} className="flex gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    log.action.includes('ESCALAT') ? 'bg-purple-500'
                    : log.action.includes('DISPUTE') ? 'bg-red-500'
                    : log.action.includes('VERIFIED') ? 'bg-green-500'
                    : log.action.includes('CHRONIC') ? 'bg-orange-500'
                    : 'bg-primary-400'
                  }`} />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {ACTION_LABELS[log.action] ?? log.action.replace(/_/g, ' ')}
                    </div>
                    {log.actor && (
                      <div className="text-xs text-gray-500">
                        by {log.actor.name} ({log.actorRole})
                      </div>
                    )}
                    {log.metadata?.reason && (
                      <div className="text-xs text-gray-500 mt-0.5 italic">"{log.metadata.reason}"</div>
                    )}
                    <div className="text-xs text-gray-400 mt-0.5">
                      {format(new Date(log.createdAt), 'dd MMM yyyy, hh:mm a')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Community reports */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Community Reports ({incident._count?.reports ?? 0})
          </h2>
          <div className="space-y-3">
            {incident.reports?.slice(0, 5).map((report: any) => (
              <div key={report.id} className="bg-gray-50 rounded-xl p-3">
                <p className="text-sm text-gray-700">{report.translatedText ?? report.description}</p>
                {report.originalText && report.originalText !== report.translatedText && (
                  <p className="text-xs text-gray-400 mt-1 italic">
                    Original ({report.language}): {report.originalText}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                </p>
              </div>
            ))}
            {(incident._count?.reports ?? 0) > 5 && (
              <p className="text-sm text-gray-500 text-center pt-2">
                +{incident._count.reports - 5} more reports
              </p>
            )}
          </div>
        </div>

        <Link href={`/report?incident=${params.id}`}
          className="btn-primary w-full text-center flex items-center justify-center gap-2">
          <Users className="w-4 h-4" />
          I have this problem too
        </Link>
      </div>
    </div>
  )
}
