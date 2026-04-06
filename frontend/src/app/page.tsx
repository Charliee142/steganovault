'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import {
  Shield, Eye, Zap, Lock, Binary, ArrowRight,
  Key, Image, FileDown, Cpu, ChevronDown,
} from 'lucide-react'
import Navbar from '@/components/Navbar'

// ─── Data ───────────────────────────────────────────────────────────────────

const features = [
  {
    icon: Shield,
    title: 'Military-Grade Encryption',
    desc: 'AES-128-CBC via Fernet with HMAC-SHA256 authentication. Your message is cryptographically signed — tampering is detectable.',
    accent: '#00d4ff',
    tag: 'AES-128-CBC',
  },
  {
    icon: Eye,
    title: 'Visually Undetectable',
    desc: 'LSB steganography modifies only the last bit of each color channel. Pixel changes are ±1 — indistinguishable to any human observer.',
    accent: '#10b981',
    tag: 'LSB Method',
  },
  {
    icon: Key,
    title: 'SHA-256 Key Derivation',
    desc: 'Passwords are never stored. SHA-256 hashing derives a deterministic 32-byte Fernet key — the same password always unlocks, others never do.',
    accent: '#f59e0b',
    tag: 'SHA-256',
  },
  {
    icon: Zap,
    title: 'Real-Time Processing',
    desc: 'Instant pixel-level bit manipulation powered by Pillow. No cloud processing, no third-party access — everything runs on your server.',
    accent: '#a78bfa',
    tag: 'Instant',
  },
]

const steps = [
  {
    num: '01',
    icon: Image,
    title: 'Upload Carrier Image',
    desc: 'Choose any PNG or JPEG image as your message carrier. Larger images hold longer messages.',
    color: 'text-vault-accent',
  },
  {
    num: '02',
    icon: Lock,
    title: 'Write & Encrypt',
    desc: 'Type your secret message and set a password. Fernet encrypts the payload before embedding.',
    color: 'text-emerald-400',
  },
  {
    num: '03',
    icon: FileDown,
    title: 'Download Encoded Image',
    desc: 'Download your PNG — visually identical to the original, but carrying your hidden payload.',
    color: 'text-amber-400',
  },
  {
    num: '04',
    icon: Key,
    title: 'Decode with Password',
    desc: 'Upload the image anywhere and enter the password. Correct key reveals the message instantly.',
    color: 'text-purple-400',
  },
]

const stats = [
  { value: '3', unit: 'bits', label: 'altered per pixel' },
  { value: '256', unit: 'bit', label: 'SHA-2 key space' },
  { value: '<1', unit: 'ms', label: 'visible difference' },
  { value: '10K', unit: 'char', label: 'max message size' },
]

// ─── Terminal animation component ────────────────────────────────────────────

const terminalLines = [
  { delay: 0, text: '$ steganovault encode --image photo.png', color: 'text-vault-muted' },
  { delay: 800, text: '> Deriving Fernet key from password...', color: 'text-vault-muted' },
  { delay: 1600, text: '> Encrypting payload: AES-128-CBC', color: 'text-vault-accent' },
  { delay: 2400, text: '> Embedding 847 bytes into LSB channels...', color: 'text-vault-accent' },
  { delay: 3200, text: '> Pixel delta: 0.003% (imperceptible)', color: 'text-vault-muted' },
  { delay: 4000, text: '✓ Encoded: steganovault_encoded.png', color: 'text-emerald-400' },
  { delay: 4600, text: '✓ Message hidden. Share freely.', color: 'text-emerald-400' },
]

function Terminal() {
  const [visibleLines, setVisibleLines] = useState<number[]>([])
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    terminalLines.forEach((line, i) => {
      setTimeout(() => {
        setVisibleLines(prev => [...prev, i])
      }, line.delay)
    })
  }, [inView])

  return (
    <div ref={ref} className="gradient-border rounded-2xl overflow-hidden">
      {/* Window chrome */}
      <div className="bg-vault-surface px-4 py-3 flex items-center gap-2 border-b border-vault-border">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="ml-2 text-xs font-mono text-vault-muted">terminal — steganovault</span>
      </div>

      {/* Terminal body */}
      <div className="bg-vault-bg p-6 font-mono text-sm min-h-[220px] relative">
        <div className="space-y-1.5">
          {terminalLines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={visibleLines.includes(i) ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.3 }}
              className={line.color}
            >
              {line.text}
            </motion.div>
          ))}
          {visibleLines.length === terminalLines.length && (
            <div className="text-vault-muted terminal-cursor" />
          )}
        </div>

        {/* Scan line */}
        <div className="absolute inset-0 scan-overlay pointer-events-none opacity-30" />
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen overflow-x-hidden">

        {/* ── Hero ────────────────────────────────────────────────────────── */}
        <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-6">

          {/* Ambient glow blobs */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[400px] pointer-events-none">
            <div className="absolute top-0 left-1/4 w-80 h-80 rounded-full bg-vault-accent/10 blur-[120px] animate-pulse-slow" />
            <div className="absolute top-10 right-1/4 w-64 h-64 rounded-full bg-purple-500/8 blur-[100px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
          </div>

          <div className="relative z-10 max-w-5xl mx-auto text-center">
            {/* Eyebrow badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2.5 glass px-5 py-2.5 rounded-full mb-10 text-sm font-mono"
            >
              <span className="w-2 h-2 rounded-full bg-vault-accent animate-pulse" />
              <span className="text-vault-muted">LSB Steganography</span>
              <span className="w-px h-3 bg-vault-border" />
              <span className="text-vault-muted">AES-128-CBC</span>
              <span className="w-px h-3 bg-vault-border" />
              <span className="text-vault-accent">Educational Tool</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mb-6 leading-[1.05] tracking-tight"
              style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(3rem, 8vw, 6rem)', fontWeight: 800 }}
            >
              Hide Messages{' '}
              <br />
              <span className="text-vault-accent glow-text">in Plain Sight</span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-vault-muted text-xl md:text-2xl max-w-2xl mx-auto mb-12 leading-relaxed"
            >
              A professional-grade steganography platform for cybersecurity education.
              Encrypt messages into images — completely{' '}
              <span className="text-vault-text font-medium">invisible without the key</span>.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/encode">
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary text-lg px-8 py-4"
                >
                  <Lock size={20} />
                  Hide a Message
                  <ArrowRight size={18} />
                </motion.div>
              </Link>
              <Link href="/decode">
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-outline text-lg px-8 py-4"
                >
                  <Eye size={20} />
                  Reveal a Secret
                </motion.div>
              </Link>
            </motion.div>
          </div>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-vault-muted"
          >
            <span className="text-xs font-mono tracking-widest">SCROLL</span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
            >
              <ChevronDown size={16} />
            </motion.div>
          </motion.div>
        </section>

        {/* ── Stats bar ───────────────────────────────────────────────────── */}
        <section className="border-y border-vault-border/30 py-8 px-6">
          <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center"
              >
                <div className="font-mono text-3xl font-bold text-vault-accent mb-1">
                  {s.value}
                  <span className="text-sm text-vault-muted ml-1">{s.unit}</span>
                </div>
                <div className="text-xs text-vault-muted font-mono uppercase tracking-wider">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── Features ────────────────────────────────────────────────────── */}
        <section className="py-32 px-6">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-20"
            >
              <p className="font-mono text-xs text-vault-accent tracking-widest uppercase mb-4">
                Why SteganoVault
              </p>
              <h2
                className="text-4xl md:text-5xl font-bold mb-5"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Built for Security{' '}
                <span className="text-vault-accent">Professionals</span>
              </h2>
              <p className="text-vault-muted text-lg max-w-2xl mx-auto">
                Every cryptographic decision follows NIST guidelines.
                Every design choice prioritizes real-world utility for cybersecurity education.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="glass rounded-2xl p-8 group cursor-default"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ background: `${f.accent}15`, border: `1px solid ${f.accent}30` }}
                    >
                      <f.icon size={24} style={{ color: f.accent }} />
                    </div>
                    <span
                      className="text-xs font-mono px-3 py-1 rounded-full"
                      style={{ color: f.accent, background: `${f.accent}12`, border: `1px solid ${f.accent}25` }}
                    >
                      {f.tag}
                    </span>
                  </div>
                  <h3
                    className="text-xl font-bold mb-3 text-vault-text"
                    style={{ fontFamily: 'Playfair Display, serif' }}
                  >
                    {f.title}
                  </h3>
                  <p className="text-vault-muted leading-relaxed text-sm">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How it works ────────────────────────────────────────────────── */}
        <section className="py-20 px-6 border-t border-vault-border/20">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Left: Steps */}
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="mb-12"
                >
                  <p className="font-mono text-xs text-vault-accent tracking-widest uppercase mb-4">
                    How it works
                  </p>
                  <h2
                    className="text-4xl font-bold mb-4"
                    style={{ fontFamily: 'Playfair Display, serif' }}
                  >
                    Four Steps to{' '}
                    <span className="text-vault-accent">Invisible Comms</span>
                  </h2>
                </motion.div>

                <div className="space-y-6">
                  {steps.map((s, i) => (
                    <motion.div
                      key={s.num}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex gap-4"
                    >
                      <div className="shrink-0 font-mono text-3xl font-bold text-vault-border w-10">
                        {s.num}
                      </div>
                      <div className="flex-1 pb-6 border-b border-vault-border/30 last:border-0">
                        <div className="flex items-center gap-2 mb-1">
                          <s.icon size={16} className={s.color} />
                          <h3 className="font-semibold text-vault-text">{s.title}</h3>
                        </div>
                        <p className="text-vault-muted text-sm leading-relaxed">{s.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Right: Terminal */}
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="animate-float"
              >
                <Terminal />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── CTA Section ─────────────────────────────────────────────────── */}
        <section className="py-32 px-6">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="gradient-border rounded-3xl p-12 md:p-16 text-center relative overflow-hidden"
            >
              {/* Background glow */}
              <div className="absolute inset-0 bg-vault-accent/3 pointer-events-none" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-vault-accent/60 to-transparent" />

              <Shield size={48} className="text-vault-accent mx-auto mb-6 relative" />
              <h2
                className="text-4xl md:text-5xl font-bold mb-5 relative"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                Ready to Go Covert?
              </h2>
              <p className="text-vault-muted text-lg mb-10 relative max-w-xl mx-auto leading-relaxed">
                Demonstrate real steganography techniques with enterprise-grade cryptography.
                Free for educational and research use.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center relative">
                <Link href="/encode">
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-primary text-lg px-8 py-4"
                  >
                    Start Encoding <ArrowRight size={18} />
                  </motion.div>
                </Link>
                <Link href="/decode">
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="btn-outline text-lg px-8 py-4"
                  >
                    <Eye size={18} /> Decode an Image
                  </motion.div>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <footer className="border-t border-vault-border/20 py-10 px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-vault-muted text-sm font-mono">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-md bg-vault-accent/10 border border-vault-accent/20 flex items-center justify-center">
                <Binary size={12} className="text-vault-accent" />
              </div>
              <span>SteganoVault</span>
              <span className="text-vault-border">·</span>
              <span>Educational Cybersecurity Tool</span>
            </div>
            <div className="flex items-center gap-6 text-xs">
              <span>LSB Steganography</span>
              <span className="text-vault-border">·</span>
              <span>AES-128-CBC</span>
              <span className="text-vault-border">·</span>
              <span>SHA-256</span>
              <span className="text-vault-border">·</span>
              <span>© {new Date().getFullYear()}</span>
            </div>
          </div>
        </footer>

      </main>
    </>
  )
}
