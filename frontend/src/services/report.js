export function formatReport({ data, profile, demo }) {
  const list = (items, fallback) => items.length ? items.map(item => '- ' + item).join('\n') : fallback
  return [
    'ProfileForge AI — analysis report',
    demo ? 'DEMO: fixed example output, not an analysis of your input.' : 'AI-assisted draft — verify all claims before use.',
    'Target role: ' + (profile.jobTitle || 'Not provided'),
    'HEADLINE\n' + data.headline,
    'ABOUT\n' + data.about,
    'REQUIREMENTS NOT EVIDENCED\n' + list(data.skillGaps, 'None identified.'),
    'RECOMMENDATIONS\n' + list(data.suggestions, 'None returned.'),
  ].join('\n\n') + '\n'
}
