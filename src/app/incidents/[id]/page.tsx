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
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { CATEGORY_LABELS, SEVERITY_COLORS, STATUS_COLORS } from '@/lib/constants'
import toast from 'react-hot-toast'

export default function IncidentDetailPage() {
  const params = useParams()
  const [incident, setIncident] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [disputing, setDisputing] = useState(false)
  const [disputeReason, setDisputeReason] = useState('')
  const [showDisputeForm, setShowDisputeForm] = useState(false)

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
          <Link href="/incidents" className="btn-primary mt-4 inline-block">
            Back to Incidents
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/incidents" className="text-gray-500 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-gray-900 truncate">{incident.title}</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Status card */}
        <div className="card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className={`badge ${SEVERITY_COLORS[incident.severity]}`}>
                  {incident.severity}
                </span>
                <span className={`badge ${STATUS_COLORS[incident.status]}`}>
                  {incident.status.replace('_', ' ')}
                </span>
                <span className="text-sm text-gray-500">
                  {CATEGORY_LABELS[incident.category as keyof typeof CATEGORY_LABELS]}
                </span>
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <MapPin className="w-4 h-4" />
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

        {/* Evidence photos */}
        {incident.evidencePhotos?.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Evidence ({incident.evidencePhotos.length} photos)
            </h2>
            <div className="flex gap-2 flex-wrap">
              {incident.evidencePhotos.map((url: string, i: number) => (
                <img
                  key={i}
                  src={url}
                  alt={`Evidence ${i + 1}`}
                  className="w-24 h-24 object-cover rounded-lg border border-gray-200"
                />
              ))}
            </div>
          </div>
        )}

        {/* Citizen verification (shown when RESOLVED) */}
        {incident.status === 'RESOLVED' && (
          <div className="card border-2 border-green-200 bg-green-50">
            <h2 className="font-semibold text-gray-900 mb-1">Is this issue actually resolved?</h2>
            <p className="text-sm text-gray-600 mb-4">
              The department has marked this as resolved. Please verify by visiting the site.
              Your verification matters — fake closures are automatically re-opened.
            </p>

            {!showDisputeForm ? (
              <div className="flex gap-3">
                <button
                  onClick={() => handleVerify(true)}
                  disabled={verifying}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                >
                  <ThumbsUp className="w-4 h-4" />
                  Yes, it's fixed
                </button>
                <button
                  onClick={() => setShowDisputeForm(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
                >
                  <ThumbsDown className="w-4 h-4" />
                  Still not fixed
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="Explain why the issue is not resolved..."
                  rows={3}
                  className="input resize-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleDispute}
                    disabled={disputing}
                    className="flex-1 btn-danger text-sm"
                  >
                    {disputing ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'File Dispute'}
                  </button>
                  <button
                    onClick={() => setShowDisputeForm(false)}
                    className="flex-1 btn-secondary text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Timeline / Audit trail */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Audit Trail
            <span className="text-xs text-gray-400 font-normal">
              (visible to citizens and officers)
            </span>
          </h2>

          <div className="space-y-4">
            {incident.auditLogs?.length === 0 ? (
              <p className="text-sm text-gray-500">No activity yet.</p>
            ) : (
              incident.auditLogs?.map((log: any) => (
                <div key={log.id} className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary-400 mt-2 flex-shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {log.action.replace(/_/g, ' ')}
                    </div>
                    {log.actor && (
                      <div className="text-xs text-gray-500">
                        by {log.actor.name} ({log.actorRole})
                      </div>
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

        {/* Reports from community */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Community Reports ({incident._count?.reports ?? 0})
          </h2>

          <div className="space-y-3">
            {incident.reports?.slice(0, 5).map((report: any) => (
              <div key={report.id} className="bg-gray-50 rounded-xl p-3">
                <p className="text-sm text-gray-700">{report.translatedText ?? report.description}</p>
                {report.originalText !== report.translatedText && (
                  <p className="text-xs text-gray-400 mt-1 italic">
                    Original ({report.language}): {report.originalText}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                </p>
              </div>
            ))}
            {incident._count?.reports > 5 && (
              <p className="text-sm text-gray-500 text-center pt-2">
                +{incident._count.reports - 5} more reports
              </p>
            )}
          </div>
        </div>

        {/* Add your report */}
        <Link
          href={`/report?incident=${params.id}`}
          className="btn-primary w-full text-center flex items-center justify-center gap-2"
        >
          <Users className="w-4 h-4" />
          I have this problem too
        </Link>
      </div>
    </div>
  )
}
