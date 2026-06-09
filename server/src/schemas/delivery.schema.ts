import { z } from 'zod';

export const deliverySchema = z.object({
  address: z.string().min(5),
  phone: z.string().min(5),
  email: z.string().email(),
  paymentMethod: z.enum(['card', 'cash']),
  paymentDetails: z.object({
    cardNumber: z.string().optional(),
    cardExpiry: z.string().optional(),
    cvv: z.string().optional(),
  }).optional(),
});
