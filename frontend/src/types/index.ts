/**
 * SteganoVault — Shared TypeScript Types
 */

// ─── API Response Types ────────────────────────────────────────────────────

export interface EncodeMetadata {
  original_size: string      // e.g. "800x600"
  payload_bytes: number      // encrypted payload size
  capacity_bytes: number     // max bytes the image could hold
  message_length: number     // original plaintext char count
}

export interface EncodeSuccessResponse {
  success: true
  message: string
  filename: string
  image_data: string         // base64-encoded PNG
  metadata: EncodeMetadata
}

export interface DecodeSuccessResponse {
  success: true
  message: string            // decrypted plaintext
  char_count: number
}

export interface ErrorResponse {
  success: false
  error: string
}

export type EncodeResponse = EncodeSuccessResponse | ErrorResponse
export type DecodeResponse = DecodeSuccessResponse | ErrorResponse

// ─── UI State Types ────────────────────────────────────────────────────────

export type OperationStatus = 'idle' | 'loading' | 'success' | 'error'

export interface FileState {
  file: File | null
  preview: string | null
  name: string | null
  sizeMB: number | null
}

export interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  onDismiss?: () => void
}
