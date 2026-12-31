export default function LoadingState({ onCancel }) {
  return <div className="empty-state" role="status"><span className="spinner" /><h3>Analyzing your profile</h3><p>Preparing your results. This may take a moment.</p><button className="button secondary cancel-button" type="button" onClick={onCancel}>Cancel analysis</button></div>
}
