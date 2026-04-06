'use client'

import { motion } from 'framer-motion'
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react'

type AlertType = 'success' | 'error' | 'warning' | 'info'

interface AlertProps {
  type: AlertType
  title?: string
  message: string
  onDismiss?: () => void
  className?: string
}

const configs: Record<AlertType, {
  icon: React.ElementType
  border: string
  bg: string
  iconColor: string
  titleColor: string
}> = {
  success: {
    icon: CheckCircle,
    border: 'border-vault-success/30',
    bg: 'bg-emerald-500/5',
    iconColor: 'text-vault-success',
    titleColor: 'text-vault-success',
  },
  error: {
    icon: AlertCircle,
    border: 'border-vault-danger/30',
    bg: 'bg-red-500/5',
    iconColor: 'text-vault-danger',
    titleColor: 'text-vault-danger',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-vault-gold/30',
    bg: 'bg-amber-500/5',
    iconColor: 'text-vault-gold',
    titleColor: 'text-vault-gold',
  },
  info: {
    icon: Info,
    border: 'border-vault-accent/30',
    bg: 'bg-vault-accent/5',
    iconColor: 'text-vault-accent',
    titleColor: 'text-vault-accent',
  },
}

export default function Alert({ type, title, message, onDismiss, className = '' }: AlertProps) {
  const config = configs[type]
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`
        flex gap-3 p-4 rounded-xl border
        ${config.border} ${config.bg}
        ${className}
      `}
      role="alert"
    >
      <Icon size={18} className={`${config.iconColor} shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        {title && (
          <p className={`text-sm font-semibold font-mono mb-0.5 ${config.titleColor}`}>
            {title}
          </p>
        )}
        <p className="text-sm text-vault-text leading-relaxed">{message}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-vault-muted hover:text-vault-text transition-colors shrink-0"
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      )}
    </motion.div>
  )
}
