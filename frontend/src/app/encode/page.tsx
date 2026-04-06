'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  Lock, Download, CheckCircle, ArrowLeft,
  Binary, Info, Eye, BarChart3, FileImage,
} from 'lucide-react'
import Navbar from '@/components/Navbar'
import ImageDropzone from '@/components/ImageDropzone'
import PasswordInput from '@/components/PasswordInput'
import Alert from '@/components/Alert'
import { encodeMessage, downloadBase64Image, formatFileSize } from '@/lib/api'
import type { EncodeMetadata, OperationStatus } from '@/types'

// ─── Capacity progress bar ────────────────────────────────────────────────────

function CapacityBar({ used, total }: { used: number; total: number }) {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0
  const color =
    pct > 90 ? 'bg-vault-danger' :
    pct > 70 ? 'bg-vault-gold' :
    'bg-vault-success'

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-mono text-vault-muted">
        <span>Image Capacity</span>
        <span>{pct.toFixed(1)}% used</span>
      </div>
      <div className="h-1.5 bg-vault-border rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <div className="flex justify-between text-xs font-mono text-vault-muted">
        <span>{used.toLocaleString()} bytes used</span>
        <span>{total.toLocaleString()} bytes total</span>
      </div>
    </div>
  )
}

// ─── Result panel ─────────────────────────────────────────────────────────────

interface ResultPanelProps {
  imageData: string
  filename: string
  metadata: EncodeMetadata
  onDownload: () => void
}

function ResultPanel({ imageData, filename, metadata, onDownload }: ResultPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Success header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-vault-success/15 border border-vault-success/30 flex items-center justify-center">
          <CheckCircle size={16} className="text-vault-success" />
        </div>
        <div>
          <p className="font-mono text-xs text-vault-success font-bold tracking-wider">ENCODING COMPLETE</p>
          <p className="text-xs text-vault-muted">Message hidden successfully</p>
        </div>
      </div>

      {/* Image preview with scan overlay */}
      <div className="relative rounded-xl overflow-hidden border border-vault-border group">
        <img
          src={`data:image/png;base64,${imageData}`}
          alt="Encoded output"
          className="w-full h-52 object-cover"
        />
        {/* Scan effect */}
        <div className="absolute inset-0 scan-overlay opacity-30 pointer-events-none" />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <div className="glass text-xs font-mono text-vault-accent px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-vault-accent animate-pulse" />
            PAYLOAD EMBEDDED
          </div>
        </div>
        <div className="absolute bottom-3 right-3 glass text-xs font-mono text-vault-muted px-2 py-1 rounded">
          {metadata.original_size}
        </div>
      </div>

      {/* Metadata grid */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Resolution', value: metadata.original_size, icon: FileImage },
          { label: 'Message Length', value: `${metadata.message_length.toLocaleString()} chars`, icon: Binary },
          { label: 'Encrypted Size', value: formatFileSize(metadata.payload_bytes), icon: Lock },
          { label: 'Capacity Used', value: `${((metadata.payload_bytes / metadata.capacity_bytes) * 100).toFixed(1)}%`, icon: BarChart3 },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-vault-surface border border-vault-border/50 rounded-xl p-3.5">
            <div className="flex items-center gap-1.5 text-vault-muted text-xs font-mono mb-1.5">
              <Icon size={11} />
              {label}
            </div>
            <div className="text-vault-accent font-mono text-sm font-bold">{value}</div>
          </div>
        ))}
      </div>

      {/* Capacity bar */}
      <div className="bg-vault-surface border border-vault-border/50 rounded-xl p-4">
        <CapacityBar used={metadata.payload_bytes} total={metadata.capacity_bytes} />
      </div>

      {/* Download button */}
      <motion.button
        onClick={onDownload}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="btn-primary w-full py-4 text-base"
      >
        <Download size={18} />
        Download Encoded PNG
      </motion.button>

      <p className="text-center text-xs font-mono text-vault-muted">
        Share this image freely — the message is invisible without the password
      </p>
    </motion.div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EncodePage() {
  // File state
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  // Form state
  const [message, setMessage] = useState('')
  const [password, setPassword] = useState('')

  // Operation state
  const [status, setStatus] = useState<OperationStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  // Result state
  const [resultImageData, setResultImageData] = useState<string | null>(null)
  const [resultFilename, setResultFilename] = useState<string>('steganovault_encoded.png')
  const [resultMeta, setResultMeta] = useState<EncodeMetadata | null>(null)

  const handleFile = useCallback((f: File) => {
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError(null)
    setResultImageData(null)
    setResultMeta(null)
    setStatus('idle')
  }, [])

  const handleClear = useCallback(() => {
    setFile(null)
    setPreview(null)
    setError(null)
    setResultImageData(null)
    setResultMeta(null)
    setStatus('idle')
  }, [])

  const handleEncode = async () => {
    if (!file || !message.trim() || !password.trim()) return

    setStatus('loading')
    setError(null)

    const response = await encodeMessage(file, message, password)

    if (response.success) {
      setResultImageData(response.image_data)
      setResultFilename(response.filename)
      setResultMeta(response.metadata)
      setStatus('success')
    } else {
      setError(response.error)
      setStatus('error')
    }
  }

  const handleDownload = () => {
    if (!resultImageData) return
    downloadBase64Image(resultImageData, resultFilename)
  }

  const isReady = !!file && message.trim().length > 0 && password.trim().length >= 4
  const isLoading = status === 'loading'

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 px-6">
        <div className="max-w-5xl mx-auto">

          {/* ── Page header ── */}
          <div className="flex items-center gap-4 mb-10">
            <Link href="/" className="text-vault-muted hover:text-vault-text transition-colors p-2 rounded-lg hover:bg-vault-surface">
              <ArrowLeft size={18} />
            </Link>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-vault-accent/10 border border-vault-accent/25 flex items-center justify-center">
                <Lock size={22} className="text-vault-accent" />
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>
                  Encode Message
                </h1>
                <p className="text-vault-muted text-sm font-mono">Embed · Encrypt · Vanish</p>
              </div>
            </div>
          </div>

          {/* ── Info banner ── */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-xl p-4 mb-8 flex items-start gap-3"
          >
            <Info size={16} className="text-vault-accent shrink-0 mt-0.5" />
            <p className="text-sm text-vault-muted leading-relaxed">
              Your message is encrypted with <span className="text-vault-text font-medium">AES-128-CBC (Fernet)</span> before
              being embedded into the image using <span className="text-vault-text font-medium">LSB steganography</span>.
              The output is a lossless <span className="text-vault-text font-medium">PNG</span> — JPEG compression
              would destroy the hidden payload.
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
                  <span className="font-mono text-vault-accent text-xs font-bold">STEP 01</span>
                  <div className="h-px flex-1 bg-vault-border/50" />
                  <span className="text-xs text-vault-muted">Carrier Image</span>
                </div>
                <ImageDropzone
                  onFileSelect={handleFile}
                  preview={preview}
                  fileName={file?.name}
                  fileSize={file?.size}
                  onClear={handleClear}
                  disabled={isLoading}
                />
              </motion.div>

              {/* Step 2: Message */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl p-6 space-y-5"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-vault-accent text-xs font-bold">STEP 02</span>
                  <div className="h-px flex-1 bg-vault-border/50" />
                  <span className="text-xs text-vault-muted">Secret Payload</span>
                </div>

                {/* Message textarea */}
                <div>
                  <label className="text-xs font-mono text-vault-muted uppercase tracking-wider mb-2 block">
                    SECRET MESSAGE
                  </label>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Type your secret message here..."
                    rows={5}
                    maxLength={10000}
                    disabled={isLoading}
                    className="input-field resize-none"
                  />
                  <div className="flex justify-between mt-1.5 text-xs font-mono text-vault-muted">
                    <span>
                      {message.length > 0
                        ? `~${(message.length * 2 + 100)} bytes after encryption`
                        : 'Max 10,000 characters'}
                    </span>
                    <span className={message.length > 9000 ? 'text-vault-gold' : ''}>
                      {message.length.toLocaleString()} / 10,000
                    </span>
                  </div>
                </div>

                {/* Password */}
                <PasswordInput
                  value={password}
                  onChange={setPassword}
                  placeholder="Min 4 characters"
                  showStrength={true}
                  hint="SHA-256 → Fernet key derivation. Never stored."
                  disabled={isLoading}
                />
              </motion.div>

              {/* Error alert */}
              <AnimatePresence>
                {error && (
                  <Alert
                    type="error"
                    title="Encoding Failed"
                    message={error}
                    onDismiss={() => setError(null)}
                  />
                )}
              </AnimatePresence>

              {/* Encode button */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <motion.button
                  onClick={handleEncode}
                  disabled={!isReady || isLoading}
                  whileHover={isReady ? { scale: 1.02 } : {}}
                  whileTap={isReady ? { scale: 0.98 } : {}}
                  className="btn-primary w-full py-4 text-base"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-vault-bg/30 border-t-vault-bg rounded-full animate-spin" />
                      Encrypting & Embedding...
                    </>
                  ) : (
                    <>
                      <Binary size={20} />
                      Encode & Hide Message
                    </>
                  )}
                </motion.button>

                {!isReady && (
                  <p className="text-center text-xs font-mono text-vault-muted mt-2">
                    {!file ? 'Upload an image to continue' :
                     !message.trim() ? 'Enter a secret message' :
                     password.trim().length < 4 ? 'Password must be at least 4 characters' : ''}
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
                <span className="font-mono text-vault-accent text-xs font-bold">STEP 03</span>
                <div className="h-px flex-1 bg-vault-border/50" />
                <span className="text-xs text-vault-muted">Encoded Output</span>
              </div>

              <AnimatePresence mode="wait">
                {status === 'idle' || status === 'error' ? (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-80 flex flex-col items-center justify-center gap-5 border-2 border-dashed border-vault-border rounded-xl"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-vault-surface border border-vault-border flex items-center justify-center">
                      <Binary size={28} className="text-vault-border" />
                    </div>
                    <div className="text-center">
                      <p className="font-mono text-sm text-vault-muted mb-1">Awaiting payload encoding</p>
                      <p className="text-xs text-vault-border font-mono">Output will appear here</p>
                    </div>
                    {/* Animated dots */}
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
                ) : status === 'loading' ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-80 flex flex-col items-center justify-center gap-6"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-2 border-vault-border animate-spin border-t-vault-accent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Lock size={18} className="text-vault-accent" />
                      </div>
                    </div>
                    <div className="text-center space-y-1 font-mono text-sm">
                      <p className="text-vault-accent">Encrypting payload...</p>
                      <p className="text-vault-muted text-xs">Embedding into LSB channels</p>
                    </div>
                    {/* Shimmer bar */}
                    <div className="w-48 h-1.5 rounded-full overflow-hidden bg-vault-border">
                      <div className="h-full animate-shimmer rounded-full" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="success">
                    {resultImageData && resultMeta && (
                      <ResultPanel
                        imageData={resultImageData}
                        filename={resultFilename}
                        metadata={resultMeta}
                        onDownload={handleDownload}
                      />
                    )}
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
