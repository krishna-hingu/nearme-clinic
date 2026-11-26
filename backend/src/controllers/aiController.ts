import { Request, Response, NextFunction } from 'express';
import { chatMessageSchema } from '../validators/aiValidators';
import { processChat } from '../services/aiService';

export async function postChat(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = chatMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: 'Invalid request', details: parsed.error.format() });
      return;
    }

    const response = await processChat(parsed.data.message);

    res.json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
}
