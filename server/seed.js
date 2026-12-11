import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { Message } from './models/Message.js';
import { SEED_REELS, SEED_MESSAGES } from '../src/lib/seedData.js';

async function seedDatabase() {
  await connectDatabase();

  const existingReels = await EvidenceReel.countDocuments();
  if (existingReels === 0) {
    const docs = SEED_REELS.map(({ _id, ...rest }) => rest);
    await EvidenceReel.insertMany(docs);
    console.info(`[Seed] Inserted ${docs.length} #JusticeForHimassTanVuu evidence reels.`);
  } else {
    console.info(`[Seed] Skipped reels (${existingReels} already exist).`);
  }

  const existingMessages = await Message.countDocuments();
  if (existingMessages === 0) {
    const msgDocs = SEED_MESSAGES.map(({ _id, ...rest }) => rest);
    await Message.insertMany(msgDocs);
    console.info(`[Seed] Inserted ${msgDocs.length} multi-room starter messages.`);
  } else {
    console.info(`[Seed] Skipped messages (${existingMessages} already exist).`);
  }

  await mongoose.disconnect();
  console.info('[Seed] Complete.');
}

seedDatabase().catch(async (err) => {
  console.error('[Seed Error]', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
