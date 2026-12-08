import { connectDB, disconnectDB } from '../config/db';
import { env } from '../config/env';
import { PERFUME_CATALOG } from '../data/perfumeCatalog';
import { Perfume } from '../models/Perfume';
import { User } from '../models/User';

// Usage:
//   npm run seed          add catalog entries that are missing, never touches existing ones
//   npm run seed:update   also overwrite existing entries with the dataset values
//   npm run seed:fresh    delete every perfume, then insert the dataset
const args = new Set(process.argv.slice(2));
const FRESH = args.has('--fresh');
const UPDATE = args.has('--update');

const seedPerfumes = async (): Promise<void> => {
  if (FRESH) {
    const { deletedCount } = await Perfume.deleteMany({});
    console.log(`Removed ${deletedCount} existing perfumes`);
  }

  const now = new Date();
  const result = await Perfume.bulkWrite(
    PERFUME_CATALOG.map((perfume) => ({
      updateOne: {
        filter: { code: perfume.code },
        // Default mode only fills gaps, so stock toggles made in the admin panel survive a re-seed.
        // Timestamps are set by hand there so existing documents are not touched at all.
        update: UPDATE
          ? { $set: perfume }
          : { $setOnInsert: { ...perfume, createdAt: now, updatedAt: now } },
        upsert: true,
        timestamps: UPDATE,
      },
    })),
  );

  console.log(
    `Perfumes: ${result.upsertedCount} added, ${result.modifiedCount} updated, ` +
      `${PERFUME_CATALOG.length - result.upsertedCount - result.modifiedCount} left unchanged`,
  );
};

const seedAdmin = async (): Promise<void> => {
  if (!env.adminEmail || !env.adminPassword) {
    console.log('Admin: skipped (set ADMIN_EMAIL and ADMIN_PASSWORD in .env, or use the first-run setup screen)');
    return;
  }
  if (await User.exists({ role: 'owner' })) {
    console.log('Admin: skipped, an owner account already exists (the seed only creates the first one)');
    return;
  }
  const owner = await User.create({
    name: env.adminName,
    email: env.adminEmail,
    password: env.adminPassword,
    role: 'owner',
    founder: true,
  });
  console.log(`Admin: created owner account ${owner.email}`);
};

const run = async (): Promise<void> => {
  await connectDB();
  await seedPerfumes();
  await seedAdmin();
};

run()
  .then(() => disconnectDB())
  .catch(async (error) => {
    console.error('Seeding failed:', error);
    await disconnectDB();
    process.exit(1);
  });
