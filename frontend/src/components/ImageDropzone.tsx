'use client'

import { useCallback, useState } from 'react'
import { useDropzone, FileRejection, Accept } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, ImageIcon, X, AlertTriangle } from 'lucide-react'
import Image from 'next/image'
import { formatFileSize } from '@/lib/api'

interface ImageDropzoneProps {
  onFileSelect: (file: File) => void
  preview: string | null
  fileName?: string | null
  fileSize?: number | null
  onClear: () => void
  pngOnly?: boolean
  disabled?: boolean
}

export default function ImageDropzone({
  onFileSelect,
  preview,
  fileName,
  fileSize,
  onClear,
  pngOnly = false,
  disabled = false,
}: ImageDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [dropError, setDropError] = useState<string | null>(null)

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      setIsDragOver(false)
      setDropError(null)

      if (rejectedFiles.length > 0) {
        const reason = rejectedFiles[0].errors[0]

        if (reason.code === 'file-too-large') {
          setDropError('File exceeds 10 MB limit. Please choose a smaller image.')
        } else if (reason.code === 'file-invalid-type') {
          setDropError(
            pngOnly
              ? 'Only PNG images are accepted for decoding (JPEG is lossy and destroys LSB data).'
              : 'Only PNG and JPEG images are supported.'
          )
        } else {
          setDropError(reason.message)
        }
        return
      }

      if (acceptedFiles[0]) {
        onFileSelect(acceptedFiles[0])
      }
    },
    [onFileSelect, pngOnly]
  )

  // ✅ FIXED: Proper Accept type (no TypeScript error)
  const acceptTypes: Accept = {
    'image/png': ['.png'],
    ...(pngOnly ? {} : { 'image/jpeg': ['.jpg', '.jpeg'] }),
  }

  const { getRootProps, getInputProps, isDragReject } = useDropzone({
    onDrop,
    accept: acceptTypes,
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    disabled,
    onDragEnter: () => {
      setIsDragOver(true)
      setDropError(null)
    },
    onDragLeave: () => setIsDragOver(false),
  })

  // ── Preview state ──
  if (preview) {
    return (
      <div className="space-y-3">
        <div className="relative rounded-xl overflow-hidden group border border-vault-border">
          {/* Preview image */}
          <Image
            src={preview}
            alt="Upload preview"
            width={500}
            height={300}
            className="w-full h-52 object-cover"
            unoptimized
          />

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-vault-bg/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <button
              onClick={onClear}
              className="flex items-center gap-2 glass px-4 py-2 rounded-lg text-red-400 hover:text-red-300 border border-red-500/20 transition-colors"
            >
              <X size={15} />
              <span className="text-sm font-medium">Remove Image</span>
            </button>
          </div>

          {/* Status badge */}
          <div className="absolute top-3 left-3 glass flex items-center gap-2 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-vault-success animate-pulse" />
            <span className="text-xs font-mono text-vault-success">IMAGE READY</span>
          </div>

          {/* Scan line effect */}
          <div className="absolute inset-0 scan-overlay pointer-events-none opacity-40" />
        </div>

        {/* File metadata */}
        {(fileName || fileSize) && (
          <div className="flex items-center justify-between text-xs font-mono text-vault-muted px-1">
            <div className="flex items-center gap-2">
              <ImageIcon size={12} />
              <span className="truncate max-w-[200px]">{fileName}</span>
            </div>
            {fileSize && <span>{formatFileSize(fileSize)}</span>}
          </div>
        )}
      </div>
    )
  }

  // ── Drop zone ──
  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-10 text-center
          cursor-pointer transition-all duration-300 select-none
          ${
            disabled
              ? 'opacity-40 cursor-not-allowed border-vault-border'
              : isDragReject
              ? 'border-vault-danger bg-red-500/5'
              : isDragOver
              ? 'border-vault-accent bg-vault-accent/5 shadow-[0_0_24px_rgba(0,212,255,0.15)]'
              : 'border-vault-border hover:border-vault-accent/40 hover:bg-vault-surface/30'
          }
        `}
      >
        <input {...getInputProps()} />

        <AnimatePresence>
          {isDragOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 rounded-xl border border-vault-accent/30 shadow-[inset_0_0_30px_rgba(0,212,255,0.08)]"
            />
          )}
        </AnimatePresence>

        <motion.div
          animate={{
            y: isDragOver ? -6 : 0,
            scale: isDragOver ? 1.02 : 1,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="flex flex-col items-center gap-4 relative z-10"
        >
          <div
            className={`
              w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300
              ${
                isDragOver
                  ? 'bg-vault-accent shadow-[0_0_24px_rgba(0,212,255,0.4)]'
                  : isDragReject
                  ? 'bg-red-500/20'
                  : 'bg-vault-surface border border-vault-border'
              }
            `}
          >
            <Upload
              size={28}
              className={
                isDragOver
                  ? 'text-vault-bg'
                  : isDragReject
                  ? 'text-vault-danger'
                  : 'text-vault-muted'
              }
            />
          </div>

          <div>
            <p className="font-semibold text-vault-text mb-1">
              {isDragReject
                ? 'Invalid file type'
                : isDragOver
                ? 'Release to upload'
                : 'Drag & drop your image'}
            </p>
            <p className="text-vault-muted text-sm">
              {pngOnly
                ? 'PNG only (JPEG destroys LSB data) · Max 10 MB'
                : 'PNG or JPEG · Max 10 MB'}
            </p>
          </div>

          {!isDragOver && !isDragReject && (
            <span className="text-xs font-mono text-vault-accent border border-vault-accent/25 px-4 py-1.5 rounded-full hover:bg-vault-accent/5 transition-colors">
              or click to browse files
            </span>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {dropError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-start gap-2 text-vault-danger text-xs font-mono px-1"
          >
            <AlertTriangle size={13} className="shrink-0 mt-0.5" />
            <span>{dropError}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}