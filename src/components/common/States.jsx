export function LoadingState({text='Loading…'}) {
  return <div className="card" role="status">{text}</div>
}
export function ErrorState({message,onRetry}) {
  return <div className="alert alert-error" role="alert"><p>{message}</p>{onRetry&&<button type="button" className="button button-secondary" onClick={onRetry}>Try again</button>}</div>
}
