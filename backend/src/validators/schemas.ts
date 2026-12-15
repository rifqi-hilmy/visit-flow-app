import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(val: string): boolean {
  if (!isoDateRegex.test(val)) return false;
  const parsed = new Date(`${val}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(val);
}

export const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

export const activitiesQuerySchema = z
  .object({
    segment: z.enum(['B2G', 'B2B'], { message: 'Segmen harus B2G atau B2B' }).optional(),
    status: z
      .enum(['NOT_VISITED', 'VISITED'], { message: 'Status harus NOT_VISITED atau VISITED' })
      .optional(),
    from: z
      .string()
      .refine(isValidIsoDate, 'Format tanggal mulai (from) harus YYYY-MM-DD')
      .optional(),
    to: z
      .string()
      .refine(isValidIsoDate, 'Format tanggal akhir (to) harus YYYY-MM-DD')
      .optional(),
    search: z.string().trim().max(100, 'Kata kunci pencarian terlalu panjang').optional(),
  })
  .refine((q) => !(q.from && q.to && q.from > q.to), {
    message: 'Tanggal mulai (from) tidak boleh lebih besar dari tanggal akhir (to)',
    path: ['from'],
  });

export const entitiesQuerySchema = z.object({
  segment: z.enum(['B2G', 'B2B'], { message: 'Segmen harus B2G atau B2B' }).optional(),
  search: z.string().trim().max(100, 'Kata kunci pencarian terlalu panjang').optional(),
});
