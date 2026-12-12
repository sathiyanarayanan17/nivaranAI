import { NextRequest, NextResponse } from 'next/server'
import { runEscalationAgent } from '@/lib/ai/agent'

/**
 * POST /api/agent/escalate
 *
 * Trigger the auto-escalation agent.
 * In production: called by a cron job every hour.
 * For demo: call this manually to show the agentic behaviour.
 *
 * Returns list of incident IDs that were escalated and why.
 */
export async function POST(request: NextRequest) {
  try {
    // In production: verify this is called by a cron service, not public
    const authHeader = request.headers.get('x-agent-secret')
    const agentSecret = process.env.AGENT_SECRET ?? 'demo-secret'

    if (authHeader !== agentSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const result = await runEscalationAgent()

    return NextResponse.json({
      success: true,
      message: `Agent run complete. Checked ${result.checked} incidents, escalated ${result.escalated.length}.`,
      escalated: result.escalated,
      chronic: result.chronic,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Escalation agent error:', error)
    return NextResponse.json({ error: 'Agent run failed', details: (error as Error).message }, { status: 500 })
  }
}

// Also allow GET for easy demo triggering (remove in production)
export async function GET() {
  const result = await runEscalationAgent()
  return NextResponse.json({
    success: true,
    escalated: result.escalated.length,
    checked: result.checked,
    incidentIds: result.escalated,
  })
}
