import React from 'react'

interface FieldProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: React.ReactNode
}

export function Field({ label, hint, error, required, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        {label}
        {required && <span className="text-amber-400 ml-1">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-slate-500 leading-relaxed">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-400 font-medium">{error}</p>
      )}
    </div>
  )
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
}

export function Input({ error, className = '', ...props }: InputProps) {
  return (
    <input
      {...props}
      className={`
        w-full px-3.5 py-2.5 rounded-lg text-sm
        bg-slate-800/60 border text-slate-100
        placeholder:text-slate-600
        focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400/60
        transition-all duration-150
        ${error
          ? 'border-red-500/60 bg-red-900/10'
          : 'border-slate-700/60 hover:border-slate-600'
        }
        ${className}
      `}
    />
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean
  options: string[]
}

export function Select({ options, error, className = '', ...props }: SelectProps) {
  return (
    <select
      {...props}
      className={`
        w-full px-3.5 py-2.5 rounded-lg text-sm
        bg-slate-800/60 border text-slate-100
        focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400/60
        transition-all duration-150 cursor-pointer
        ${error
          ? 'border-red-500/60 bg-red-900/10'
          : 'border-slate-700/60 hover:border-slate-600'
        }
        ${className}
      `}
    >
      <option value="">Select…</option>
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  )
}

export function Textarea({ error, className = '', ...props }: InputProps & { error?: boolean } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
      className={`
        w-full px-3.5 py-2.5 rounded-lg text-sm
        bg-slate-800/60 border text-slate-100
        placeholder:text-slate-600
        focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400/60
        transition-all duration-150 resize-y min-h-20
        ${error
          ? 'border-red-500/60 bg-red-900/10'
          : 'border-slate-700/60 hover:border-slate-600'
        }
        ${className}
      `}
    />
  )
}

interface RatingProps {
  value: number
  onChange: (v: number) => void
  max?: number
  label?: string
}

export function StarRating({ value, onChange, max = 10 }: RatingProps) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`
            w-7 h-7 rounded text-xs font-bold transition-all duration-100
            ${n <= value
              ? 'bg-amber-400 text-slate-900'
              : 'bg-slate-700/60 text-slate-500 hover:bg-slate-600'
            }
          `}
        >
          {n}
        </button>
      ))}
      {value > 0 && (
        <span className="ml-2 text-sm text-amber-400 font-semibold">{value}/10</span>
      )}
    </div>
  )
}

interface SectionProps {
  number: string
  title: string
  icon: string
  children: React.ReactNode
}

export function Section({ number, title, icon, children }: SectionProps) {
  return (
    <div className="rounded-xl border border-slate-700/50 overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 bg-slate-800/40 border-b border-slate-700/50">
        <span className="text-xl">{icon}</span>
        <div>
          <span className="text-xs text-amber-400 font-bold uppercase tracking-widest">
            Section {number}
          </span>
          <h3 className="text-sm font-bold text-slate-100 font-[var(--font-display)]">
            {title}
          </h3>
        </div>
      </div>
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  )
}
