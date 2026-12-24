import { NextRequest, NextResponse } from 'next/server';
import { expect, it, vi } from 'vitest';

vi.mock('@prisma/client', () => ({
  LeadSource: { DEMO_REQUEST: 'DEMO_REQUEST' },
  LeadStatus: { NEW: 'NEW' },
}));
// No `emailQueue`: this route must not queue an email.
vi.mock('@/lib/prisma', () => ({
  prisma: {
    lead: { create: vi.fn(async () => ({ id: 'lead-1', score: 30 })) },
    analyticsEvent: { create: vi.fn() },
  },
}));
vi.mock('@/lib/logger', () => ({
  apiLogger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock('@/lib/csrf', () => ({
  withCsrfProtection: (_request: Request, handler: () => Promise<NextResponse>) => handler(),
}));
vi.mock('@/lib/redis', () => ({ getRedisClient: () => null }));

import { POST } from '../route';
import { prisma } from '@/lib/prisma';

it.each(['es', 'en', 'pt'])('stores a demo lead (%s) and promises no email', async language => {
  const response = await POST(
    new NextRequest('http://localhost:3000/api/leads/demo', {
      method: 'POST',
      headers: { 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '198.51.100.1' },
      body: JSON.stringify({
        product: 'dhanam',
        email: 'persona@example.com',
        role: 'cfo',
        useCase: 'presupuesto',
        preferredLanguage: language,
      }),
    })
  );
  const body = await response.json();
  expect(body).toMatchObject({ success: true, leadId: 'lead-1' });
  expect(body.message).not.toMatch(/correo|e-?mail/i);
  expect(prisma.lead.create).toHaveBeenLastCalledWith({
    data: expect.objectContaining({ ipAddress: '203.0.113.7' }),
  });
});
