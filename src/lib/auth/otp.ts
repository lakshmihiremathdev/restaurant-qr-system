import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/prisma'

const OTP_EXPIRY_SECONDS = parseInt(process.env.OTP_EXPIRY_SECONDS || '300', 10)
const OTP_MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS || '5', 10)
const RATE_LIMIT_WINDOW_MINUTES = 15
const MAX_REQUESTS_PER_WINDOW = 3

export interface DevOtpEntry {
  phone: string
  code: string
  expiresAt: Date
  createdAt: Date
}

// Global in-memory cache for dev mode only (persists across Next.js HMR reloads)
const globalDevOtpMap = (globalThis as any).__devOtpMap || new Map<string, DevOtpEntry>()
if (process.env.NODE_ENV === 'development') {
  ;(globalThis as any).__devOtpMap = globalDevOtpMap
}

export function getDevActiveOtps(): DevOtpEntry[] {
  if (process.env.NODE_ENV !== 'development') {
    return []
  }

  const now = new Date()
  const active: DevOtpEntry[] = []

  for (const [phone, entry] of globalDevOtpMap.entries()) {
    if (new Date(entry.expiresAt) > now) {
      active.push(entry)
    } else {
      globalDevOtpMap.delete(phone)
    }
  }

  return active.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function requestOtp(phone: string): Promise<{ success: boolean; message: string }> {
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000)

  const recentCount = await prisma.otpCode.count({
    where: {
      phone,
      createdAt: {
        gte: windowStart,
      },
    },
  })

  if (recentCount >= MAX_REQUESTS_PER_WINDOW) {
    return {
      success: false,
      message: 'Too many OTP requests. Please try again after 15 minutes.',
    }
  }

  // Generate cryptographically random 6-digit OTP
  const rawCode = crypto.randomInt(100000, 999999).toString()
  const codeHash = await bcrypt.hash(rawCode, 10)
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000)
  const createdAt = new Date()

  await prisma.otpCode.create({
    data: {
      phone,
      codeHash,
      expiresAt,
    },
  })

  // Store in in-memory cache and print to server terminal in dev mode only
  if (process.env.NODE_ENV === 'development') {
    globalDevOtpMap.set(phone, {
      phone,
      code: rawCode,
      expiresAt,
      createdAt,
    })

    console.log(`\n========================================`)
    console.log(`[DEV OTP] Phone: ${phone} | Code: ${rawCode}`)
    console.log(`========================================\n`)
  }

  return {
    success: true,
    message: 'OTP generated successfully.',
  }
}

export async function verifyOtp(phone: string, code: string): Promise<{ success: boolean; message: string }> {
  const activeChallenge = await prisma.otpCode.findFirst({
    where: {
      phone,
      expiresAt: {
        gt: new Date(),
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  if (!activeChallenge) {
    if (process.env.NODE_ENV === 'development') {
      globalDevOtpMap.delete(phone)
    }
    return {
      success: false,
      message: 'Invalid or expired OTP.',
    }
  }

  if (activeChallenge.attempts >= OTP_MAX_ATTEMPTS) {
    if (process.env.NODE_ENV === 'development') {
      globalDevOtpMap.delete(phone)
    }
    return {
      success: false,
      message: 'Maximum OTP verification attempts exceeded. Please request a new OTP.',
    }
  }

  const isMatch = await bcrypt.compare(code, activeChallenge.codeHash)

  if (!isMatch) {
    const updatedAttempts = activeChallenge.attempts + 1
    await prisma.otpCode.update({
      where: { id: activeChallenge.id },
      data: {
        attempts: updatedAttempts,
      },
    })

    if (updatedAttempts >= OTP_MAX_ATTEMPTS && process.env.NODE_ENV === 'development') {
      globalDevOtpMap.delete(phone)
    }

    return {
      success: false,
      message: 'Invalid or expired OTP.',
    }
  }

  // Delete used challenge
  await prisma.otpCode.delete({
    where: { id: activeChallenge.id },
  })

  if (process.env.NODE_ENV === 'development') {
    globalDevOtpMap.delete(phone)
  }

  return {
    success: true,
    message: 'OTP verified successfully.',
  }
}
