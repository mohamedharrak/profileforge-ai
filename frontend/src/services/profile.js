export function validateProfile(values) {
  const errors = {}
  if ([values.headline, values.about, values.experience, values.skills].map(v => v.trim()).join(' ').trim().length < 30) {
    errors.headline = 'Provide at least 30 characters across your profile fields.'
  }
  if (values.jobDescription.trim().length < 30) errors.jobDescription = 'Provide at least 30 characters of job description.'
  return errors
}

// Name and profile URL are unnecessary for rewriting and are deliberately omitted.
export function buildAnalysisPayload(profile) {
  return {
    profileText: [
      ['Headline', profile.headline], ['About', profile.about],
      ['Experience', profile.experience], ['Skills', profile.skills],
    ].map(([label, value]) => label + ': ' + value.trim()).join('\n\n'),
    jobDescription: 'Target job title: ' + profile.jobTitle.trim() + '\n\n' + profile.jobDescription.trim(),
  }
}
