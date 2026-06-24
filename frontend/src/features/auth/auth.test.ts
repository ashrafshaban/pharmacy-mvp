import { describe, it, expect } from 'vitest';
import { z } from 'zod';

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

describe('Login validation', () => {
  it('accepts valid credentials shape', () => {
    const result = loginSchema.safeParse({ username: 'admin', password: 'admin123' });
    expect(result.success).toBe(true);
  });

  it('rejects empty username', () => {
    const result = loginSchema.safeParse({ username: '', password: 'admin123' });
    expect(result.success).toBe(false);
  });
});
