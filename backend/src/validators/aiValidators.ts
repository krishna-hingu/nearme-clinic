import { z } from 'zod';

export const chatMessageSchema = z.object({
  message: z.string().min(1).max(1000),
  conversationId: z.string().max(100).optional(),
});

export type ChatMessageBody = z.infer<typeof chatMessageSchema>;
