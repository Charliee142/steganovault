'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  Eye, Unlock, ArrowLeft, Copy, CheckCircle,
  Info, MessageSquare, Hash, Shield,
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import ImageDropzone from '@/components/ImageDropzone'
import PasswordInput from '@/components/PasswordInput'
import Alert from '@/components/Alert'
import { decodeMessage, copyToClipboard } from '@/lib/api'
import type { OperationStatus } from '@/types'

// ─── Decoded message display ──────────────────────────────────────────────────

interface MessagePanelProps {
  message: string
  charCount: number
}

function MessagePanel({ message, charCount }: MessagePanelProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyToClipboard(message)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  const wordCount = message.trim().split(/\s+/).filter(Boolean).length

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Success header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
          <CheckCircle size={16} className="text-vault-success" />
        </div>
        <div>
          <p className="font-mono text-xs text-vault-success font-bold tracking-wider">
            MESSAGE DECRYPTED
          </p>
          <p className="text-xs text-vault-muted">AES-128-CBC · HMAC verified</p>
        </div>
      </div>

      {/* Message box */}
      <div className="relative bg-vault-bg border border-vault-border rounded-xl overflow-hidden">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-vault-surface border-b border-vault-border">
          <div className="flex items-center gap-2 text-xs font-mono text-vault-muted">
            <MessageSquare size={12} />
            secret_message.txt
          </div>
          <motion.button
            onClick={handleCopy}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-lg transition-all
              ${copied
                ? 'bg-vault-success/15 text-vault-success border border-vault-success/30'
                : 'bg-vault-border/30 text-vault-muted hover:text-vault-text hover:bg-vault-border/50'
              }
            `}
          >
            {copied ? (
              <>
                <CheckCircle size={12} /> Copied!
              </>
            ) : (
              <>
                <Copy size={12} /> Copy
              </>
            )}
          </motion.button>
        </div>

        {/* Message content */}
        <div className="p-5 min-h-[160px] max-h-[280px] overflow-y-auto">
          <p className="text-vault-text leading-relaxed whitespace-pre-wrap text-sm">
            {message}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Hash, label: 'Characters', value: charCount.toLocaleString() },
          { icon: MessageSquare, label: 'Words', value: wordCount.toLocaleString() },
          { icon: Shield, label: 'Integrity', value: 'Verified' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-vault-surface border border-vault-border/50 rounded-xl p-3.5 text-center">
            <Icon size={14} className="text-vault-muted mx-auto mb-1.5" />
            <div className="font-mono text-sm font-bold text-vault-accent mb-0.5">{value}</div>
            <div className="text-xs text-vault-muted font-mono">{label}</div>
          </div>
        ))}
      </div>

      {/* Big copy button */}
      <motion.button
        onClick={handleCopy}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`
          w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2
          transition-all duration-300 border
          ${copied
            ? 'bg-vault-success/10 text-vault-success border-vault-success/30'
            : 'bg-vault-surface text-vault-muted border-vault-border hover:text-vault-text hover:border-vault-muted'
          }
        `}
      >
        {copied ? <><CheckCircle size={16} /> Copied to Clipboard!</> : <><Copy size={16} /> Copy Full Message</>}
      </motion.button>
    </motion.div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DecodePage() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<OperationStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [decodedMessage, setDecodedMessage] = useState<string | null>(null)
  const [charCount, setCharCount] = useState(0)

  const handleFile = useCallback((f: File) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError(null)
    setDecodedMessage(null)
    setStatus('idle')
  }, [])

  const handleClear = useCallback(() => {
    setFile(null)
    setPreview(null)
    setError(null)
    setDecodedMessage(null)
    setStatus('idle')
  }, [])

  const handleDecode = async () => {
    if (!file || !password.trim()) return

    setStatus('loading')
    setError(null)
    setDecodedMessage(null)

    const response = await decodeMessage(file, password)

    if (response.success) {
      setDecodedMessage(response.message)
      setCharCount(response.char_count)
      setStatus('success')
    } else {
      setError(response.error)
      setStatus('error')
    }
  }

  const isReady = !!file && password.trim().length > 0
  const isLoading = status === 'loading'

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 px-6">
        <div className="max-w-5xl mx-auto">

          {/* ── Page header ── */}
          <div className="flex items-center gap-4 mb-10">
            <Link
              href="/"
              className="text-vault-muted hover:text-vault-text transition-colors p-2 rounded-lg hover:bg-vault-surface"
            >
              <ArrowLeft size={18} />
            </Link>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
                <Eye size={22} className="text-emerald-400" />
              </div>
              <div>
                <h1
                  className="text-2xl font-bold"
                  style={{ fontFamily: 'Playfair Display, serif' }}
                >
                  Decode Message
                </h1>
                <p className="text-vault-muted text-sm font-mono">Extract · Decrypt · Reveal</p>
              </div>
            </div>
          </div>

          {/* ── Info banner ── */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-4 mb-8 flex items-start gap-3"
          >
            <Info size={16} className="text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-sm text-vault-muted leading-relaxed">
              Upload a <span className="text-vault-text font-medium">PNG image</span> encoded with SteganoVault
              and enter the original password. The LSB payload is extracted and decrypted using
              your <span className="text-vault-text font-medium">SHA-256-derived Fernet key</span>.
              A wrong password returns an HMAC error — not a wrong message.
            </p>
          </motion.div>

          {/* ── Main grid ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* Left column: inputs */}
            <div className="space-y-6">

              {/* Step 1: Image */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 mb-5">
                  <span className="font-mono text-emerald-400 text-xs font-bold">STEP 01</span>
                  <div className="h-px flex-1 bg-vault-border/50" />
                  <span className="text-xs text-vault-muted">Encoded PNG</span>
                </div>
                <ImageDropzone
                  onFileSelect={handleFile}
                  preview={preview}
                  fileName={file?.name}
                  fileSize={file?.size}
                  onClear={handleClear}
                  pngOnly={true}
                  disabled={isLoading}
                />
                <p className="mt-3 text-xs font-mono text-vault-muted flex items-center gap-1.5">
                  <Info size={11} />
                  PNG only — JPEG compression destroys LSB steganography data
                </p>
              </motion.div>

              {/* Step 2: Password */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl p-6"
              >
                <div className="flex items-center gap-2 mb-5">
                  <span className="font-mono text-emerald-400 text-xs font-bold">STEP 02</span>
                  <div className="h-px flex-1 bg-vault-border/50" />
                  <span className="text-xs text-vault-muted">Decryption Key</span>
                </div>
                <PasswordInput
                  value={password}
                  onChange={setPassword}
                  placeholder="Enter the password used during encoding"
                  showStrength={false}
                  label="DECRYPTION PASSWORD"
                  hint="Must exactly match the password used when encoding."
                  disabled={isLoading}
                />
              </motion.div>

              {/* Error alert */}
              <AnimatePresence>
                {error && (
                  <Alert
                    type="error"
                    title="Decryption Failed"
                    message={error}
                    onDismiss={() => setError(null)}
                  />
                )}
              </AnimatePresence>

              {/* Decode button */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <motion.button
                  onClick={handleDecode}
                  disabled={!isReady || isLoading}
                  whileHover={isReady ? { scale: 1.02 } : {}}
                  whileTap={isReady ? { scale: 0.98 } : {}}
                  className="w-full py-4 text-base font-semibold rounded-xl flex items-center justify-center gap-2
                             bg-emerald-500 text-white transition-all duration-200
                             hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]
                             disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-emerald-500 disabled:hover:shadow-none"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Extracting & Decrypting...
                    </>
                  ) : (
                    <>
                      <Unlock size={20} />
                      Reveal Hidden Message
                    </>
                  )}
                </motion.button>

                {!isReady && (
                  <p className="text-center text-xs font-mono text-vault-muted mt-2">
                    {!file ? 'Upload an encoded PNG to continue' : 'Enter the decryption password'}
                  </p>
                )}
              </motion.div>
            </div>

            {/* Right column: result */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-2 mb-5">
                <span className="font-mono text-emerald-400 text-xs font-bold">STEP 03</span>
                <div className="h-px flex-1 bg-vault-border/50" />
                <span className="text-xs text-vault-muted">Revealed Message</span>
              </div>

              <AnimatePresence mode="wait">
                {(status === 'idle' || status === 'error') && (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-80 flex flex-col items-center justify-center gap-5 border-2 border-dashed border-vault-border rounded-xl"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-vault-surface border border-vault-border flex items-center justify-center">
                      <Eye size={28} className="text-vault-border" />
                    </div>
                    <div className="text-center">
                      <p className="font-mono text-sm text-vault-muted mb-1">No message extracted yet</p>
                      <p className="text-xs text-vault-border font-mono">Decrypted text will appear here</p>
                    </div>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-vault-border animate-pulse"
                          style={{ animationDelay: `${i * 0.3}s` }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}

                {status === 'loading' && (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-80 flex flex-col items-center justify-center gap-6"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-2 border-vault-border animate-spin border-t-emerald-400" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Eye size={18} className="text-emerald-400" />
                      </div>
                    </div>
                    <div className="text-center space-y-1 font-mono text-sm">
                      <p className="text-emerald-400">Extracting LSB data...</p>
                      <p className="text-vault-muted text-xs">Decrypting with Fernet key</p>
                    </div>
                    <div className="w-48 h-1.5 rounded-full overflow-hidden bg-vault-border">
                      <div className="h-full animate-shimmer rounded-full" />
                    </div>
                  </motion.div>
                )}

                {status === 'success' && decodedMessage && (
                  <motion.div key="success">
                    <MessagePanel message={decodedMessage} charCount={charCount} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

          </div>
        </div>
      </main>
    </>
  )
}
