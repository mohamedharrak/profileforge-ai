import { useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import ProfileForm from './components/ProfileForm'
import AnalysisDashboard from './components/AnalysisDashboard'
import { demoProfile } from './data/demoData'
import { analyzeProfile, apiOrigin, linkedInStartUrl } from './services/api'
import { analyzeDemo } from './services/mockApi'
import { buildAnalysisPayload, validateProfile } from './services/profile.js'
import './App.css'

const emptyProfile = { name: '', profileUrl: '', headline: '', about: '', experience: '', skills: '', jobTitle: '', jobDescription: '' }

function App() {
  const [values, setValues] = useState(emptyProfile)
  const [errors, setErrors] = useState({})
  const [demoMode, setDemoMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [connectionMessage, setConnectionMessage] = useState('')
  const popup = useRef(null)
  const activeRequest = useRef(null)

  useEffect(() => {
    function receive(event) {
      if (event.origin !== apiOrigin || event.source !== popup.current || event.data?.type !== 'linkedin-import') return
      popup.current = null
      if (event.data.error) { setConnectionMessage(event.data.error); return }
      if (typeof event.data.profile?.name !== 'string') return
      setValues((previous) => ({ ...previous, name: event.data.profile.name }))
      setResult(null)
      setConnectionMessage('Name imported. Add your profile URL and career details manually before analyzing.')
    }
    window.addEventListener('message', receive)
    return () => {
      window.removeEventListener('message', receive)
      activeRequest.current?.abort()
      activeRequest.current = null
    }
  }, [])

  function connectLinkedIn() {
    popup.current = window.open(linkedInStartUrl, 'linkedin-connect', 'popup,width=600,height=750')
    setConnectionMessage(popup.current ? 'Complete the LinkedIn connection in the new window. If unavailable, paste your details below.' : 'Your browser blocked the connection window. Allow popups or paste your details below.')
  }

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setResult(null)
    setError('')
  }

  function resetResults() { setResult(null); setError('') }
  function handleClear() { setValues(emptyProfile); setErrors({}); setConnectionMessage(''); popup.current?.close(); popup.current = null; resetResults() }
  function handleLoadDemo() { setValues({ ...emptyProfile, ...demoProfile }); setDemoMode(true); setErrors({}); setConnectionMessage(''); popup.current?.close(); popup.current = null; resetResults() }
  function handleModeChange(value) { setDemoMode(value); resetResults() }

  function cancelAnalysis() {
    const request = activeRequest.current
    if (!request) return
    activeRequest.current = null
    request.abort()
    setLoading(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (activeRequest.current) return
    const nextErrors = demoMode ? {} : validateProfile(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus()
      return
    }
    const request = new AbortController()
    activeRequest.current = request
    setLoading(true)
    resetResults()
    const profile = demoMode ? { ...emptyProfile, ...demoProfile } : { ...values }
    try {
      const data = demoMode ? await analyzeDemo() : await analyzeProfile(buildAnalysisPayload(profile), request.signal)
      if (activeRequest.current === request) setResult({ data, profile, demo: demoMode, id: Date.now() })
    } catch (caught) {
      if (activeRequest.current === request && !request.signal.aborted) setError(caught.message || 'Something went wrong. Please try again.')
    } finally {
      if (activeRequest.current === request) {
        activeRequest.current = null
        setLoading(false)
      }
    }
  }

  return <div id="top"><Header demoMode={demoMode} onDemoChange={handleModeChange} disabled={loading} /><main className="page"><div className="intro"><div><div className="intro-label"><span /> YOUR PROFILE WORKSPACE</div><h1>Make your profile<br /><span>work for you.</span></h1><p>Turn your experience into a LinkedIn profile that speaks to your next opportunity.</p></div><div className="intro-aside"><span className="aside-icon">✧</span><div><strong>Made for your next move</strong><p>Thoughtful suggestions, tailored to the role you want.</p></div></div></div><div className="workspace"><div><div className="column-heading"><div><h2>Your profile</h2><p>Tell us about yourself and the role you're aiming for.</p></div><span className="required-note">Profile details and job description required</span></div><ProfileForm values={values} errors={errors} onChange={handleChange} onSubmit={handleSubmit} onClear={handleClear} onLoadDemo={handleLoadDemo} loading={loading} onConnect={connectLinkedIn} demoMode={demoMode} connectionMessage={connectionMessage} /></div><AnalysisDashboard result={result} loading={loading} error={error} onCancel={cancelAnalysis} /></div></main><footer><span>✦ &nbsp;ProfileForge AI</span><span>Built for the next step in your career.</span></footer></div>
}

export default App
