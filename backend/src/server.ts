import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';

async function start(): Promise<void> {
  await connectDatabase();
  const port = parseInt(env.PORT, 10);
  app.listen(port, () => {
    console.log(`NearMe Clinic API running on http://localhost:${port}`);
    console.log(`Environment: ${env.NODE_ENV}`);
    console.log(`AI: ${env.GEMINI_API_KEY ? 'Gemini enabled' : 'Basic search mode (no Gemini key)'}`);
  });
}

start().catch(console.error);
