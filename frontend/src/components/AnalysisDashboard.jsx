import { useState } from 'react'
import { formatReport } from '../services/report.js'
import RewriteCard from './RewriteCard'
import SkillGapCard from './SkillGapCard'
import Recommendations from './Recommendations'
import LoadingState from './LoadingState'

function Results({ result }) {
  const [headline, setHeadline] = useState(result.data.headline)
  const [about, setAbout] = useState(result.data.about)
  function downloadReport() {
    const report = formatReport({ ...result, data: { ...result.data, headline, about } })
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'profileforge-analysis.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="results">
    {result.demo && <div className="demo-notice"><strong>Example output</strong> These fixed results use the sample profile, not your submitted text.</div>}
    <div className="result-toolbar"><p>Review and edit the suggested drafts before using them.</p><button type="button" className="button secondary" onClick={downloadReport} disabled={!headline.trim() || !about.trim()}>Download report</button></div>
    <RewriteCard title="Improved headline" original={result.profile.headline} improved={headline} onEdit={setHeadline} maxLength={220} />
    <RewriteCard title="Improved About section" original={result.profile.about} improved={about} onEdit={setAbout} maxLength={5000} />
    <SkillGapCard skills={result.profile.skills} gaps={result.data.skillGaps} />
    <Recommendations suggestions={result.data.suggestions} />
    <p className="results-note">Review all suggestions for accuracy before adding them to your profile.</p>
  </div>
}

export default function AnalysisDashboard({ result, loading, error, onCancel }) {
  return (
    <section className="dashboard" aria-labelledby="results-title">
      <div className="dashboard-heading"><div><span className="eyebrow">Your results</span><h2 id="results-title">A stronger first impression.</h2><p>Your personalized profile suggestions will appear here.</p></div>{result && <span className={result.demo ? 'result-badge demo' : 'result-badge'}>{result.demo ? 'Demo Results' : 'Analysis complete'}</span>}</div>
      {loading ? <LoadingState onCancel={onCancel} /> : error ? <div className="empty-state error-state" role="alert"><span className="empty-icon">!</span><h3>Unable to analyze</h3><p>{error}</p></div> : result ? <Results key={result.id} result={result} /> : <div className="empty-state"><div className="empty-illustration" aria-hidden="true"><span>✦</span><i /><i /><i /></div><h3>Your next opportunity starts here</h3><p>Fill in your profile and target role, then run an analysis to see suggestions tailored to your goals.</p><div className="empty-hint"><span>✓</span> Headline &amp; About rewrites <span>✓</span> Skill gaps and next steps</div></div>}
    </section>
  )
}
