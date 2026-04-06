'use client'

import { useState, useCallback } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'

interface PasswordInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  showStrength?: boolean
  label?: string
  hint?: string
  disabled?: boolean
}

function getStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: '' }

  let score = 0
  if (password.length >= 4) score++
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-vault-danger' }
  if (score <= 2) return { score: 2, label: 'Fair', color: 'bg-vault-gold' }
  if (score <= 3) return { score: 3, label: 'Good', color: 'bg-blue-400' }
  return { score: 4, label: 'Strong', color: 'bg-vault-success' }
}

export default function PasswordInput({
  value,
  onChange,
  placeholder = 'Enter password...',
  showStrength = false,
  label = 'ENCRYPTION PASSWORD',
  hint,
  disabled = false,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const strength = showStrength ? getStrength(value) : null

  return (
    <div className="space-y-2">
      {/* Label */}
      <label className="flex items-center gap-2 text-xs font-mono text-vault-muted uppercase tracking-wider">
        <Lock size={11} />
        {label}
      </label>

      {/* Input wrapper */}
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="current-password"
          className="input-field pr-12"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShowPassword(v => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-vault-muted hover:text-vault-text transition-colors p-1"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      {/* Strength meter */}
      {showStrength && value.length > 0 && strength && (
        <div className="space-y-1.5">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className={`
                  h-1 flex-1 rounded-full transition-all duration-300
                  ${i <= strength.score ? strength.color : 'bg-vault-border'}
                `}
              />
            ))}
          </div>
          <p className="text-xs font-mono text-vault-muted">
            Strength:{' '}
            <span className={
              strength.label === 'Strong' ? 'text-vault-success'
              : strength.label === 'Good' ? 'text-blue-400'
              : strength.label === 'Fair' ? 'text-vault-gold'
              : 'text-vault-danger'
            }>
              {strength.label}
            </span>
          </p>
        </div>
      )}

      {/* Hint text */}
      {hint && (
        <p className="text-xs font-mono text-vault-muted">{hint}</p>
      )}
    </div>
  )
}
