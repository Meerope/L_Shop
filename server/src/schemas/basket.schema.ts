import { z } from 'zod';

export const basketSchema = z.object({
  productId: z.string().min(1),
  count: z.number().int().positive().optional(),
});
