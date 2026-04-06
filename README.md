# 🔐 SteganoVault

> **Hide Messages in Plain Sight** — A professional steganography platform for cybersecurity education and demonstration.

![SteganoVault](https://img.shields.io/badge/SteganoVault-v1.0.0-00d4ff?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-4.2-092E20?style=flat-square&logo=django)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js)
![License](https://img.shields.io/badge/License-Educational-f59e0b?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Security Architecture](#security-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Reference](#api-reference)
- [How LSB Steganography Works](#how-lsb-steganography-works)
- [Troubleshooting](#troubleshooting)

---

## Overview

SteganoVault implements **LSB (Least Significant Bit) steganography** combined with **Fernet symmetric encryption** to hide encrypted messages inside ordinary images. The embedded payload is cryptographically secure and visually undetectable.

### Core Features

| Feature | Details |
|---------|---------|
| **Encode** | Hide AES-encrypted messages inside PNG/JPEG images |
| **Decode** | Extract and decrypt hidden messages with password |
| **Encryption** | Fernet (AES-128-CBC + HMAC-SHA256) |
| **Key Derivation** | SHA-256 password hashing → Fernet-compatible key |
| **Steganography** | LSB modification of R, G, B channels (1 bit per channel) |
| **File Safety** | Output always PNG (lossless) — JPEG destroys LSB data |

---

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    ENCODE PIPELINE                       │
│                                                          │
│  plaintext   →  [Fernet Encrypt]  →  ciphertext         │
│  password    →  [SHA-256]          →  32-byte key        │
│                                                          │
│  ciphertext bits → LSB of R,G,B channels               │
│  4-byte header (payload length) prepended               │
│                                                          │
│  Output: PNG (lossless, pixel delta ≤ 1 per channel)   │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                    DECODE PIPELINE                       │
│                                                          │
│  PNG → extract LSBs → read 4-byte length header        │
│  → extract N bytes → [Fernet Decrypt with SHA-256 key] │
│  → plaintext message                                    │
│                                                          │
│  Wrong password → InvalidToken (HMAC mismatch)         │
└─────────────────────────────────────────────────────────┘
```

### Cryptographic Layers

1. **SHA-256 Key Derivation**: `password → SHA-256 → 32 bytes → base64url → Fernet key`
2. **Fernet Encryption**: AES-128 in CBC mode with PKCS7 padding + HMAC-SHA256 authentication tag
3. **LSB Embedding**: Modified 1 bit per R/G/B channel → max visual delta of 1/255 per channel
4. **Length Header**: 4-byte big-endian uint32 prefix enables exact payload extraction

---

## Tech Stack

### Backend
- **Django 4.2** — REST API framework
- **Django REST Framework** — Serialization, throttling, parsers
- **Pillow** — Image reading, pixel manipulation, PNG export
- **cryptography (Fernet)** — AES-128-CBC + HMAC-SHA256 encryption
- **python-dotenv** — Environment variable management

### Frontend
- **Next.js 14** (App Router) — React framework with API proxying
- **TypeScript** — Full type safety across components
- **Tailwind CSS** — Utility-first styling with custom design tokens
- **Framer Motion** — Page transitions, hover animations, enter effects
- **react-dropzone** — Drag and drop file uploads with validation
- **Google Fonts** — Playfair Display + Space Mono + DM Sans

---

## Project Structure

```
steganovault/
├── backend/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── steganography.py    ← Core LSB engine + Fernet crypto
│   │   ├── views.py            ← /encode, /decode REST endpoints
│   │   └── urls.py             ← URL routing
│   ├── steganvault/
│   │   ├── __init__.py
│   │   ├── settings.py         ← Django config, CORS, DRF, throttling
│   │   ├── urls.py             ← Root URL configuration
│   │   └── wsgi.py             ← WSGI entry point
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx          ← Root layout + fonts + metadata
    │   │   ├── globals.css         ← Tailwind + custom CSS + animations
    │   │   ├── page.tsx            ← Landing page (hero, features, CTA)
    │   │   ├── encode/
    │   │   │   └── page.tsx        ← Full encode workflow
    │   │   └── decode/
    │   │       └── page.tsx        ← Full decode workflow
    │   ├── components/
    │   │   ├── Navbar.tsx          ← Responsive navigation with active state
    │   │   ├── ImageDropzone.tsx   ← Drag & drop with preview + validation
    │   │   ├── PasswordInput.tsx   ← Password field with strength meter
    │   │   └── Alert.tsx           ← Animated success/error/info alerts
    │   ├── lib/
    │   │   └── api.ts              ← API client + download + clipboard utils
    │   └── types/
    │       └── index.ts            ← Shared TypeScript interfaces
    ├── package.json
    ├── next.config.js              ← API proxy rewrite rules
    ├── tailwind.config.ts          ← Custom colors, animations, shadows
    ├── postcss.config.js
    └── tsconfig.json
```

---

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm or yarn

---

### Backend Setup

```bash
# 1. Navigate to backend directory
cd steganovault/backend

# 2. Create and activate virtual environment
python -m venv venv

# macOS/Linux
source venv/bin/activate

# Windows
venv\Scripts\activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Set up environment variables
cp .env.example .env
# Open .env and set your SECRET_KEY

# 5. Run Django (no database needed — no models)
python manage.py runserver 8000
```

✅ Backend running at: `http://localhost:8000`
✅ Health check: `GET http://localhost:8000/api/health`

---

### Frontend Setup

```bash
# 1. Navigate to frontend directory
cd steganovault/frontend

# 2. Install Node dependencies
npm install

# 3. Start development server
npm run dev
```

✅ Frontend running at: `http://localhost:3000`

> **Note**: Both servers must run simultaneously. Next.js automatically proxies
> `/api/*` requests to `http://localhost:8000/api/*` via `next.config.js`.

---

### Production Deployment

#### Backend (Gunicorn + Nginx)
```bash
# Install gunicorn (already in requirements.txt)
gunicorn steganvault.wsgi:application --bind 0.0.0.0:8000 --workers 4

# Set in .env:
DEBUG=False
ALLOWED_HOSTS=yourdomain.com
SECRET_KEY=your-long-random-secret-key
```

#### Frontend (Vercel or self-hosted)
```bash
npm run build
npm run start
# or: deploy to Vercel with `vercel deploy`
```

---

## API Reference

### `POST /api/encode`

Embed an encrypted message into an image using LSB steganography.

**Request** (multipart/form-data):

| Field | Type | Description |
|-------|------|-------------|
| `image` | File | PNG or JPEG carrier image (max 10 MB) |
| `message` | string | Plaintext secret message (max 10,000 chars) |
| `password` | string | Encryption password (min 4 chars) |

**Response 200:**
```json
{
  "success": true,
  "message": "Your secret message has been successfully hidden in the image.",
  "filename": "steganovault_encoded.png",
  "image_data": "<base64-encoded PNG>",
  "metadata": {
    "original_size": "800x600",
    "payload_bytes": 312,
    "capacity_bytes": 180000,
    "message_length": 42
  }
}
```

**Response 422 (validation error):**
```json
{
  "success": false,
  "error": "Message too large: image can hold 180000 bytes, but payload is 210000 bytes."
}
```

---

### `POST /api/decode`

Extract and decrypt a hidden message from an LSB-encoded image.

**Request** (multipart/form-data):

| Field | Type | Description |
|-------|------|-------------|
| `image` | File | PNG image with embedded payload (max 10 MB) |
| `password` | string | Password used during encoding |

**Response 200:**
```json
{
  "success": true,
  "message": "The decrypted secret message text.",
  "char_count": 38
}
```

**Response 422 (wrong password):**
```json
{
  "success": false,
  "error": "Incorrect password or the message has been tampered with."
}
```

---

### `GET /api/health`

Service health check.

**Response 200:**
```json
{
  "status": "operational",
  "service": "SteganoVault API",
  "version": "1.0.0"
}
```

---

## How LSB Steganography Works

### The Math

Each pixel in an RGB image has three 8-bit color channels (0–255).

```
Original pixel:  R=200 (11001000)  G=150 (10010110)  B=75 (01001011)
                          ↑                  ↑               ↑
                      LSB = 0            LSB = 0          LSB = 1

After embedding bits [1, 0, 1]:
Modified pixel:  R=201 (11001001)  G=150 (10010110)  B=75 (01001011)
                 Δ = +1               Δ = 0             Δ = 0
```

A change of ±1 in a color channel (out of 255 possible values) is **completely invisible** to the human eye. The modified image is perceptually identical.

### Capacity Calculation

```
image capacity (bytes) = floor(width × height × 3 bits / 8) − 4 bytes header
```

For a typical 800×600 image:
```
= floor(800 × 600 × 3 / 8) − 4
= floor(180,000) − 4
= 179,996 bytes maximum payload
```

### Why PNG Only for Output

JPEG uses **lossy compression** — it deliberately discards data it considers "unimportant." This includes the exact low-order bit values we use for our payload, destroying the hidden message. PNG compression is lossless and always preserves exact pixel values.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `CORS error` in browser | Ensure Django is running on port 8000 and `CORS_ALLOW_ALL_ORIGINS=True` in debug mode |
| `No hidden message found` | The image was not encoded with SteganoVault, or was converted to JPEG |
| `Incorrect password` error | Password must exactly match — it's case-sensitive and whitespace-sensitive |
| `Message too large` | Use a higher-resolution image or shorten the message |
| Frontend can't reach API | Check that both `npm run dev` (port 3000) and `python manage.py runserver` (port 8000) are running |
| `pip install` fails | Ensure you're using Python 3.10+ and have activated the virtual environment |

---

## Educational Notes

This tool demonstrates several core cybersecurity concepts:

- **Steganography vs. Cryptography**: Steganography hides the *existence* of a message; cryptography hides its *content*. SteganoVault uses both.
- **Defense in Depth**: An attacker who finds the image still cannot read the message without breaking AES-128.
- **HMAC Authentication**: Fernet includes an HMAC signature — a wrong password produces an `InvalidToken` error, not a garbled message. This prevents known-plaintext attacks.
- **Key Derivation**: Using SHA-256 as a KDF (Key Derivation Function) maps arbitrary-length passwords to fixed-length cryptographic keys.

---

*Built for cybersecurity education. Not for use in circumventing lawful monitoring or in production security systems.*
