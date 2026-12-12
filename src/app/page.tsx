import Link from 'next/link'
import {
  Waves, Trash2, Construction, Lightbulb, Droplets,
  AlertTriangle, MapPin, Users, CheckCircle, Shield,
  Mic, Camera, ArrowRight, TrendingUp, Clock, Zap,
  BarChart3, MessageCircle, Trophy,
} from 'lucide-react'

const stats = [
  { label: 'Incidents Resolved', value: '1,247', icon: CheckCircle, color: 'text-green-400' },
  { label: 'Cities Active',       value: '89',    icon: MapPin,       color: 'text-electric-400' },
  { label: 'Avg Resolution',      value: '4.2d',  icon: Clock,        color: 'text-brand-400' },
  { label: 'Resolution Rate',     value: '94%',   icon: TrendingUp,   color: 'text-saffron-400' },
]

const categories = [
  { icon: Waves,       label: 'Drainage',    count: '342', color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300' },
  { icon: Trash2,      label: 'Garbage',     count: '289', color: 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-300' },
  { icon: Construction,label: 'Roads',       count: '201', color: 'from-orange-500/20 to-red-500/20 border-orange-500/30 text-orange-300' },
  { icon: Lightbulb,   label: 'Streetlight', count: '156', color: 'from-yellow-500/20 to-saffron-500/20 border-yellow-500/30 text-yellow-300' },
  { icon: Droplets,    label: 'Water',       count: '134', color: 'from-electric-500/20 to-blue-500/20 border-electric-500/30 text-electric-300' },
  { icon: AlertTriangle,label: 'Encroachment',count:'125', color: 'from-red-500/20 to-pink-500/20 border-red-500/30 text-red-300' },
]

const steps = [
  {
    num: '01',
    title: 'Community Reporting',
    desc: 'Report in your language via voice, text or photo. No app required.',
    icon: Mic,
    gradient: 'from-brand-500 to-electric-500',
  },
  {
    num: '02',
    title: 'AI Clustering',
    desc: '30 complaints about the same drain become 1 community incident automatically.',
    icon: Zap,
    gradient: 'from-saffron-500 to-orange-500',
  },
  {
    num: '03',
    title: 'Smart Routing',
    desc: 'Consolidated evidence reaches the right department, not 30 separate tickets.',
    icon: TrendingUp,
    gradient: 'from-green-500 to-electric-500',
  },
  {
    num: '04',
    title: 'Citizen Verification',
    desc: 'Citizens confirm or dispute the fix. Fake closures are automatically re-opened.',
    icon: Shield,
    gradient: 'from-brand-500 to-pink-500',
  },
]

const novelFeatures = [
  {
    icon: '🔮',
    title: 'Predictive Forecasting',
    desc: 'AI detects recurring infrastructure failures before citizens report them again.',
    href: '/predictions',
    gradient: 'from-brand-900/60 to-electric-900/60 border-brand-500/30',
  },
  {
    icon: '🏆',
    title: 'Accountability Scorecard',
    desc: 'Every department gets a public A to F grade. Citizens can see who is slacking.',
    href: '/scorecard',
    gradient: 'from-saffron-900/40 to-orange-900/40 border-saffron-500/30',
  },
  {
    icon: '⚡',
    title: 'Auto-Escalation Agent',
    desc: 'No officer response in 48 hours? AI escalates to CRITICAL automatically.',
    href: '/dashboard',
    gradient: 'from-red-900/40 to-brand-900/40 border-red-500/30',
  },
]

const languages = ['हिंदी', 'ଓଡ଼ିଆ', 'తెలుగు', 'தமிழ்', 'বাংলা', 'मराठी', 'ಕನ್ನಡ', 'English']

export default function HomePage() {
  return (
    <div className="min-h-screen font-body">

      {/* NAV */}
      <nav className="glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow-brand">
              <span className="font-display font-black text-white text-sm">N</span>
            </div>
            <span className="font-display font-bold text-white text-lg tracking-tight">Nivaran AI</span>
            <span className="text-xs bg-brand-500/20 text-brand-300 border border-brand-500/30 px-2 py-0.5 rounded-full font-semibold">
              Beta
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-white/60 hover:text-white text-sm font-semibold transition-colors hidden sm:block">
              Officer Dashboard
            </Link>
            <Link href="/scorecard" className="text-white/60 hover:text-white text-sm font-semibold transition-colors hidden sm:block">
              Scorecard
            </Link>
            <Link href="/report" className="btn-primary text-sm py-2 px-5">
              Report Issue
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative pt-28 pb-20 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-electric-500/15 rounded-full blur-[100px]" />
          <div className="absolute top-40 right-10 w-64 h-64 bg-saffron-500/10 rounded-full blur-[80px]" />
        </div>

        {/* India flag stripe */}
        <div className="absolute top-16 left-0 right-0 h-0.5 flex">
          <div className="flex-1 bg-gradient-to-r from-transparent via-saffron-500 to-transparent opacity-60" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 text-center">
          {/* Language pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {languages.map((l) => (
              <span key={l} className="bg-white/5 border border-white/10 text-white/60 px-3 py-1 rounded-full text-sm font-body">
                {l}
              </span>
            ))}
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl font-black tracking-tight leading-none mb-6">
            <span className="text-white">Report.</span>{' '}
            <span className="text-gradient-brand">Cluster.</span>
            <br />
            <span className="text-white">Resolve.</span>{' '}
            <span className="text-gradient-saffron">Verify.</span>
          </h1>

          <p className="text-white/55 text-xl max-w-2xl mx-auto mb-10 font-body leading-relaxed">
            30 people reporting the same blocked drain should not mean 30 separate complaints.
            Nivaran AI groups them into one community incident and holds the right department accountable.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
            <Link href="/report" className="btn-saffron text-base px-8 py-4 rounded-2xl">
              <Mic className="w-5 h-5" />
              Report a Problem
            </Link>
            <Link href="/incidents" className="btn-secondary text-base px-8 py-4">
              <MapPin className="w-5 h-5" />
              View Live Map
            </Link>
          </div>

          {/* Input badges */}
          <div className="flex flex-wrap justify-center gap-6 text-white/40 text-sm font-body">
            {[
              { icon: Mic,    label: 'Voice in any Indian language' },
              { icon: Camera, label: 'Photo evidence' },
              { icon: Shield, label: 'Citizen data protected' },
              { icon: MessageCircle, label: 'SMS accessible' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-brand-400" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-10 border-y border-white/6">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => {
              const Icon = s.icon
              return (
                <div key={s.label} className="stat-pill flex-col text-center py-5">
                  <Icon className={`w-6 h-6 ${s.color} mb-2`} />
                  <div className="font-display text-3xl font-black text-white">{s.value}</div>
                  <div className="text-white/40 text-xs mt-1 font-body">{s.label}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* PROBLEM VS SOLUTION */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="section-title text-white">The Problem With Today's System</h2>
            <p className="section-subtitle">One drain. 30 tickets. Zero accountability.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Before */}
            <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-8">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-red-400 font-display font-bold text-sm uppercase tracking-widest">Before Nivaran</span>
              </div>
              <div className="space-y-3">
                {[
                  'Resident 1 calls helpline in Hindi',
                  'Resident 2 submits web form in English',
                  'Residents 3 to 15 message the ward office',
                  'Residents 16 to 30 do not know who to contact',
                  '30 unrelated complaints, same drain',
                  'Each one marked "in process" separately',
                  'Problem marked resolved. Drain still blocked.',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-white/60 font-body">
                    <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                      x
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* After */}
            <div className="rounded-3xl border border-green-500/20 bg-green-500/5 p-8">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-green-400 font-display font-bold text-sm uppercase tracking-widest">With Nivaran</span>
              </div>
              <div className="space-y-3">
                {[
                  '30 reports detected near one GPS location',
                  'AI clusters them into 1 drainage incident',
                  'Consolidated evidence report created instantly',
                  'Routed to Municipal Drainage Department',
                  'Officer sees: 30 reports, CRITICAL severity',
                  'Resolution photo required as proof',
                  'Citizens verify. Disputed if fake. No escape.',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-white/70 font-body">
                    <span className="w-5 h-5 rounded-full bg-green-500/20 text-green-400 text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                      v
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-electric-500/40 to-transparent" />
        </div>
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="section-title text-white">How Nivaran Works</h2>
            <p className="section-subtitle">Four steps from street problem to verified fix.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step, i) => {
              const Icon = step.icon
              return (
                <div key={step.num} className="card group hover:border-brand-500/30 transition-all duration-300">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center mb-5 shadow-glow-brand group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="font-mono text-xs text-white/25 font-bold mb-2 tracking-widest">{step.num}</div>
                  <h3 className="font-display font-bold text-white text-lg mb-2">{step.title}</h3>
                  <p className="text-white/50 text-sm font-body leading-relaxed">{step.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="section-title text-white">Six Issue Categories</h2>
            <p className="section-subtitle">Every major municipal problem, covered.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => {
              const Icon = cat.icon
              return (
                <Link
                  key={cat.label}
                  href={`/incidents?category=${cat.label.toUpperCase()}`}
                  className={`group rounded-2xl border bg-gradient-to-br ${cat.color} p-5 text-center hover:scale-105 transition-all duration-200 cursor-pointer`}
                >
                  <Icon className="w-7 h-7 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                  <div className="font-display font-bold text-sm text-white">{cat.label}</div>
                  <div className="text-xs text-white/40 mt-1 font-body">{cat.count}</div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* NOVEL FEATURES */}
      <section className="py-24 relative">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="section-title text-white">
              Beyond Complaint Management
            </h2>
            <p className="section-subtitle">Three capabilities no other civic platform has.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {novelFeatures.map((f) => (
              <Link key={f.title} href={f.href}
                className={`group card-glow bg-gradient-to-br ${f.gradient} hover:scale-[1.02] transition-all duration-300 cursor-pointer block`}>
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform inline-block">{f.icon}</div>
                <h3 className="font-display font-bold text-white text-xl mb-2">{f.title}</h3>
                <p className="text-white/55 text-sm font-body leading-relaxed mb-4">{f.desc}</p>
                <div className="flex items-center gap-1 text-brand-300 text-sm font-semibold">
                  Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-950/80 via-brand-900/40 to-transparent" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-500/20 rounded-full blur-[80px]" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-5xl font-black text-white mb-4 tracking-tight">
            See a problem in your city?
          </h2>
          <p className="text-white/50 text-lg font-body mb-10">
            Report it in your language. We handle the routing, clustering and follow-up.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/report" className="btn-saffron text-base px-8 py-4">
              Report a Problem <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/dashboard" className="btn-secondary text-base px-8 py-4">
              <Users className="w-5 h-5" /> Officer Login
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/6 py-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-brand flex items-center justify-center">
              <span className="font-display font-black text-white text-xs">N</span>
            </div>
            <span className="font-display font-bold text-white">Nivaran AI</span>
            <span className="text-white/30 text-sm font-body">Community-Powered Civic Resolution</span>
          </div>
          <div className="text-sm font-body text-white/30">
            Built for{' '}
            <span className="text-brand-400 font-semibold">Code Relay 5.0</span>
            {' · '}
            <span className="text-electric-400 font-semibold">AI for Bharat</span>
            {' · '}
            IIT Bhubaneswar
          </div>
        </div>
      </footer>
    </div>
  )
}
