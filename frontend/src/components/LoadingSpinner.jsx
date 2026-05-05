import React from 'react'

export default function LoadingSpinner({ label = 'Loading', fullScreen = false, size = 'md' }){
  const diameter = size === 'sm' ? 'h-8 w-8 border-2' : size === 'lg' ? 'h-14 w-14 border-4' : 'h-11 w-11 border-4'
  return (
    <div className={fullScreen ? 'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-sm' : 'flex items-center justify-center py-10'}>
      <div className="glass-panel flex items-center gap-4 rounded-2xl px-5 py-4 shadow-soft">
        <div className={`animate-spin rounded-full border-slate-200 border-t-blue-600 ${diameter}`}></div>
        <div className="text-sm font-medium text-slate-700">{label}</div>
      </div>
    </div>
  )
}
