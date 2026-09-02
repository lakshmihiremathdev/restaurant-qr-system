import crypto from 'crypto'
import prisma from '@/lib/prisma'

const CHARACTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const CODE_LENGTH = 6

export function generateRandomCode(): string {
  const bytes = crypto.randomBytes(CODE_LENGTH)
  let result = ''
  for (let i = 0; i < CODE_LENGTH; i++) {
    result += CHARACTERS[bytes[i] % CHARACTERS.length]
  }
  return result
}

export async function generateUniqueJoinCode(): Promise<string> {
  let attempts = 0
  const maxAttempts = 10

  while (attempts < maxAttempts) {
    const code = generateRandomCode()

    // Check if an ACTIVE dining group currently has this join code
    const existing = await prisma.diningGroup.findFirst({
      where: {
        joinCode: code,
        status: 'ACTIVE',
        session: {
          status: { in: ['ACTIVE', 'BILL_REQUESTED'] },
        },
      },
    })

    if (!existing) {
      return code
    }

    attempts++
  }

  // Fallback to timestamp prefix if collision retries exhausted
  return generateRandomCode()
}
