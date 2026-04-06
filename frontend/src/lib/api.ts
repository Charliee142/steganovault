/**
 * SteganoVault API Client
 * ========================
 * Handles all communication with the Django REST backend.
 * Base URL is proxied by Next.js rewrite rules in next.config.js.
 */

import type { EncodeResponse, DecodeResponse } from '@/types'

const API_BASE = '/api'

// ─── Encode ───────────────────────────────────────────────────────────────

/**
 * Submit an image + message + password to embed a hidden payload.
 *
 * @param image    - PNG or JPEG file object
 * @param message  - Plaintext secret message (max 10,000 chars)
 * @param password - Encryption password (min 4 chars)
 */
export async function encodeMessage(
  image: File,
  message: string,
  password: string
): Promise<EncodeResponse> {
  const formData = new FormData()
  formData.append('image', image)
  formData.append('message', message)
  formData.append('password', password)

  try {
    const response = await fetch(`${API_BASE}/encode`, {
      method: 'POST',
      body: formData,
    })

    const data = await response.json()
    return data as EncodeResponse
  } catch (error) {
    return {
      success: false,
      error: 'Unable to reach the server. Please ensure the backend is running on port 8000.',
    }
  }
}

// ─── Decode ───────────────────────────────────────────────────────────────

/**
 * Submit an encoded image + password to extract the hidden message.
 *
 * @param image    - PNG image with embedded payload
 * @param password - Password used during encoding
 */
export async function decodeMessage(
  image: File,
  password: string
): Promise<DecodeResponse> {
  const formData = new FormData()
  formData.append('image', image)
  formData.append('password', password)

  try {
    const response = await fetch(`${API_BASE}/decode`, {
      method: 'POST',
      body: formData,
    })

    const data = await response.json()
    return data as DecodeResponse
  } catch (error) {
    return {
      success: false,
      error: 'Unable to reach the server. Please ensure the backend is running on port 8000.',
    }
  }
}

// ─── Health Check ─────────────────────────────────────────────────────────

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/health`, { method: 'GET' })
    const data = await response.json()
    return data.status === 'operational'
  } catch {
    return false
  }
}

// ─── Utilities ────────────────────────────────────────────────────────────

/**
 * Trigger a browser download of a base64-encoded PNG image.
 */
export function downloadBase64Image(base64Data: string, filename: string): void {
  const link = document.createElement('a')
  link.href = `data:image/png;base64,${base64Data}`
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Copy text to clipboard with fallback for older browsers.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const success = document.execCommand('copy')
    document.body.removeChild(textarea)
    return success
  }
}

/**
 * Format file size from bytes to human-readable string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
