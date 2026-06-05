'use client'

export default function Error({ error, reset }) {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2 style={{ color: '#0f5132' }}>Something went wrong</h2>
      <button onClick={reset} style={{ marginTop: '1rem', color: '#f3a712' }}>
        Try again
      </button>
    </div>
  )
}