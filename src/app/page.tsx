import Link from 'next/link'
import {
  Waves,
  Trash2,
  Construction,
  Lightbulb,
  Droplets,
  AlertTriangle,
  MapPin,
  Users,
  CheckCircle,
  Shield,
  Mic,
  Camera,
  ArrowRight,
  TrendingUp,
  Clock,
  Flag,
} from 'lucide-react'

const stats = [
  { label: 'Incidents Resolved', value: '1,247', icon: CheckCircle, color: 'text-green-600' },
  { label: 'Cities Active', value: '89', icon: MapPin, color: 'text-blue-600' },
  { label: 'Avg Resolution', value: '4.2 days', icon: Clock, color: 'text-purple-600' },
  { label: 'Resolution Rate', value: '94%', icon: TrendingUp, color: 'text-orange-600' },
]

const categories = [
  { icon: Waves, label: 'Drainage', color: 'bg-blue-100 text-blue-700', count: '342' },
  { icon: Trash2, label: 'Garbage', color: 'bg-green-100 text-green-700', count: '289' },
  { icon: Construction, label: 'Roads', color: 'bg-orange-100 text-orange-700', count: '201' },
  { icon: Lightbulb, label: 'Streetlights', color: 'bg-yellow-100 text-yellow-700', count: '156' },
  { icon: Droplets, label: 'Water Supply', color: 'bg-cyan-100 text-cyan-700', count: '134' },
  { icon: AlertTriangle, label: 'Encroachment', color: 'bg-red-100 text-red-700', count: '125' },
]

const steps = [
  {
    step: '01',
    title: 'Community Reporting',
    description:
      'Residents report civic problems through voice in their language, text, or photographs. No app installation required for basic reporting.',
    icon: Mic,
    color: 'bg-primary-50 text-primary-600',
  },
  {
    step: '02',
    title: 'AI Issue Intelligence',
    description:
      'AI identifies the issue type, location, and severity. Similar reports within 500m are automatically grouped into one community incident.',
    icon: TrendingUp,
    color: 'bg-orange-50 text-orange-600',
  },
  {
    step: '03',
    title: 'Smart Routing',
    description:
      'The system recommends the responsible municipal department and delivers a consolidated evidence report — not 30 individual complaints.',
    icon: Flag,
    color: 'bg-green-50 text-green-600',
  },
  {
    step: '04',
    title: 'Independent Verification',
    description:
      'After resolution, citizens verify the fix on-site. Disputed closures are automatically re-opened and escalated. No fake resolutions.',
    icon: Shield,
    color: 'bg-purple-50 text-purple-600',
  },
]

const languages = ['हिंदी', 'ଓଡ଼ିଆ', 'తెలుగు', 'தமிழ்', 'বাংলা', 'मराठी', 'ಕನ್ನಡ', 'English']

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <span className="font-bold text-gray-900 text-lg">Nivaran AI</span>
            <span className="ml-2 text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-medium">
              Beta
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-gray-600 hover:text-gray-900 font-medium text-sm transition-colors"
            >
              Officer Dashboard
            </Link>
            <Link href="/report" className="btn-primary text-sm py-2 px-4">
              Report Issue
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 bg-gradient-to-br from-primary-950 via-primary-800 to-primary-600 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-400 rounded-full blur-3xl" />
        </div>

        {/* Indian flag stripe */}
        <div className="absolute top-0 left-0 right-0 h-1 flex">
          <div className="flex-1 bg-india-saffron" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-india-green" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            {/* Language pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {languages.map((lang) => (
                <span
                  key={lang}
                  className="bg-white/10 text-white/80 px-3 py-1 rounded-full text-sm border border-white/20"
                >
                  {lang}
                </span>
              ))}
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Report. Cluster.
              <br />
              <span className="text-accent-400">Resolve. Verify.</span>
            </h1>

            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto leading-relaxed">
              30 people reporting the same blocked drain shouldn't mean 30 separate complaints.
              Nivaran AI groups them into one community incident, routes it to the right department,
              and lets citizens verify the fix.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                href="/report"
                className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-lg"
              >
                <Mic className="w-5 h-5" />
                Report a Problem
              </Link>
              <Link
                href="/incidents"
                className="bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl border border-white/30 transition-all duration-200 flex items-center justify-center gap-2 text-lg"
              >
                <MapPin className="w-5 h-5" />
                View Map
              </Link>
            </div>

            {/* Input methods */}
            <div className="flex flex-wrap justify-center gap-6 text-primary-200 text-sm">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4" />
                <span>Voice in any Indian language</span>
              </div>
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4" />
                <span>Photo evidence</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Citizen data protected</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="text-center">
                  <div className="flex justify-center mb-2">
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* The core problem */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">The Problem With Today's System</h2>
            <p className="text-lg text-gray-600">
              A single blocked drain in Bhubaneswar generates 30 separate complaints across different
              channels. The department sees 30 unrelated tickets. The drain stays blocked.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Before */}
            <div className="bg-red-50 border border-red-100 rounded-2xl p-8">
              <div className="text-red-600 font-bold text-sm uppercase tracking-wide mb-4">
                Before Nivaran
              </div>
              <div className="space-y-3">
                {[
                  'Resident 1 calls helpline in Hindi',
                  'Resident 2 submits web form in English',
                  'Residents 3–15 WhatsApp the ward office',
                  'Residents 16–30 don't know who to contact',
                  '30 unrelated complaints, same drain',
                  'Department marks each one "in process"',
                  'Problem marked resolved. Drain still blocked.',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-gray-700">
                    <span className="w-5 h-5 rounded-full bg-red-200 text-red-700 text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                      ✗
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* After */}
            <div className="bg-green-50 border border-green-100 rounded-2xl p-8">
              <div className="text-green-600 font-bold text-sm uppercase tracking-wide mb-4">
                With Nivaran
              </div>
              <div className="space-y-3">
                {[
                  '30 reports detected near one location',
                  'AI clusters them: "1 drainage incident"',
                  'Consolidated evidence report created',
                  'Routed to Municipal Drainage Department',
                  'Officer sees: 30 reports, HIGH severity',
                  'Resolution photo required as evidence',
                  'Citizens verify — disputed if fake',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-gray-700">
                    <span className="w-5 h-5 rounded-full bg-green-200 text-green-700 text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                      ✓
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How Nivaran Works</h2>
            <p className="text-lg text-gray-600">Four steps from street problem to verified resolution.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={step.step} className="relative">
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gray-100 z-0 -translate-y-0.5" />
                  )}
                  <div className="relative z-10">
                    <div className={`w-16 h-16 rounded-2xl ${step.color} flex items-center justify-center mb-4`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <div className="text-xs font-bold text-gray-400 tracking-widest mb-2">
                      STEP {step.step}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Issue categories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Municipal Issue Categories</h2>
            <p className="text-gray-600">Covering the six most common civic problems in Indian cities.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => {
              const Icon = cat.icon
              return (
                <Link
                  key={cat.label}
                  href={`/incidents?category=${cat.label.toUpperCase()}`}
                  className="card hover:shadow-md transition-all duration-200 text-center group cursor-pointer"
                >
                  <div className={`w-12 h-12 rounded-xl ${cat.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="font-semibold text-gray-900 text-sm">{cat.label}</div>
                  <div className="text-xs text-gray-500 mt-1">{cat.count} incidents</div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary-950">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            See a problem in your city?
          </h2>
          <p className="text-primary-200 text-lg mb-8">
            Report it in your language. We handle the rest.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/report"
              className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-8 py-4 rounded-xl flex items-center justify-center gap-2 text-lg transition-all"
            >
              Report a Problem
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/dashboard"
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl border border-white/20 flex items-center justify-center gap-2 text-lg transition-all"
            >
              <Users className="w-5 h-5" />
              Officer Login
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary-600 rounded flex items-center justify-center">
                <span className="text-white font-bold text-xs">N</span>
              </div>
              <span className="text-white font-bold">Nivaran AI</span>
              <span className="text-gray-600 text-sm">— Community-Powered Civic Resolution</span>
            </div>
            <div className="text-sm">
              Built for{' '}
              <span className="text-primary-400 font-medium">Code Relay 5.0</span>
              {' · '}
              <span className="text-primary-400">AI for Bharat</span>
              {' · '}
              IIT Bhubaneswar
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
