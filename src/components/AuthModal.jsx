import { useState, useEffect } from 'react'

const MOCK_USERS = [
  { email: 'demo@test.com', password: 'demo1234', name: 'Demo User' },
]

export default function AuthModal({ onClose, onSuccess }) {
  const [tab, setTab] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    await new Promise((r) => setTimeout(r, 600)) // fake network delay

    if (tab === 'signup') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.')
      } else {
        // Mock signup: add user and auto sign in
        MOCK_USERS.push({ email, password, name: email.split('@')[0] })
        setSuccessMsg('Account created! You can now sign in.')
        setTab('signin')
      }
    } else {
      const match = MOCK_USERS.find((u) => u.email === email && u.password === password)
      if (!match) {
        setError('Invalid email or password.')
      } else {
        // Store mock session in localStorage
        localStorage.setItem('mock_user', JSON.stringify({ email: match.email, name: match.name }))
        onSuccess(match)
      }
    }

    setLoading(false)
  }

  const handleGoogle = async () => {
    setError(null)
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    // Mock Google login — always succeeds with a demo Google account
    const mockGoogleUser = { email: 'google.user@gmail.com', name: 'Google User' }
    localStorage.setItem('mock_user', JSON.stringify(mockGoogleUser))
    setLoading(false)
    onSuccess(mockGoogleUser)
  }

  const switchTab = (t) => { setTab(t); setError(null); setSuccessMsg(null) }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-[#131313] border border-white/[0.08] rounded-2xl shadow-2xl p-6 sm:p-8">

        <button onClick={onClose} aria-label="Close"
          className="absolute top-4 right-4 w-8 h-8 bg-white/[0.06] hover:bg-white/[0.12] rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mb-6">
          <h2 className="text-white text-2xl font-extrabold">
            {tab === 'signin' ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {tab === 'signin' ? 'Sign in to register for events.' : 'Join to start booking tickets.'}
          </p>
        </div>

        {/* Mock credentials hint */}
        <div className="mb-5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 text-xs">
          <span className="font-bold">Demo credentials:</span> demo@test.com / demo1234
        </div>

        <div className="flex gap-1 bg-white/[0.04] rounded-xl p-1 mb-6">
          {[['signin', 'Sign In'], ['signup', 'Sign Up']].map(([t, label]) => (
            <button key={t} onClick={() => switchTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === t ? 'bg-white text-[#0d0d0d]' : 'text-gray-500 hover:text-white'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {successMsg ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-400 text-sm text-center">
            {successMsg}
            <button onClick={() => setSuccessMsg(null)} className="block mt-2 mx-auto text-xs underline underline-offset-2 hover:text-emerald-300">
              Go to sign in
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-400 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="block text-white text-sm font-semibold mb-1.5">Email</label>
              <input type="email" required autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
            </div>
            <div>
              <label className="block text-white text-sm font-semibold mb-1.5">Password</label>
              <input type="password" required minLength={6}
                autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all" />
              {tab === 'signup' && <p className="mt-1.5 text-gray-600 text-xs">Minimum 6 characters.</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl py-3 transition-all duration-200 shadow-lg shadow-emerald-500/20">
              {loading ? 'Please wait…' : tab === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-gray-600 text-xs">or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>
            <button type="button" onClick={handleGoogle} disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.10] disabled:opacity-60 text-white font-semibold text-sm rounded-xl py-3 transition-all duration-200">
              {loading ? 'Connecting…' : (
                <>
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
