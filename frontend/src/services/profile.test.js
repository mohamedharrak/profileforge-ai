import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAnalysisPayload, validateProfile } from './profile.js'
import { formatReport } from './report.js'

const profile = { name: 'Private Name', profileUrl: 'https://example.org/private', headline: 'React developer building accessible web apps', about: '', experience: '', skills: 'React', jobTitle: 'Engineer', jobDescription: 'Seeking a developer with frontend experience' }

test('payload contains career details but not separate identity fields', () => {
  const payload = buildAnalysisPayload(profile)
  assert.match(payload.profileText, /React developer/)
  assert.doesNotMatch(JSON.stringify(payload), /Private Name|example.org/)
  assert.deepEqual(validateProfile(profile), {})
})

test('validation rejects missing career evidence and short job descriptions', () => {
  assert.deepEqual(Object.keys(validateProfile({ ...profile, headline: '', skills: '', jobDescription: 'short' })), ['headline', 'jobDescription'])
})

test('export reflects edited drafts, marks demo results, and omits full source profile', () => {
  const report = formatReport({ profile, demo: true, data: { headline: 'Edited headline', about: 'Edited about', skillGaps: [], suggestions: ['Add a project'] } })
  assert.match(report, /DEMO: fixed example/)
  assert.match(report, /Edited headline/)
  assert.match(report, /Edited about/)
  assert.match(report, /None identified/)
  assert.match(report, /Add a project/)
  assert.doesNotMatch(report, /Private Name|example.org|Seeking a developer/)
})
