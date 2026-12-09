import { connectDB, disconnectDB } from '../config/db';
import { Perfume } from '../models/Perfume';

// Attaches the photos already uploaded to the Cloudinary "spectra_guide" folder to their perfumes.
// Usage:
//   npm run photos:attach            only perfumes that have no photos yet
//   npm run photos:attach -- --force replace the photos of the perfumes listed below
// The first photo of each perfume is the cover shown in the shop.
const CLOUD = 'https://res.cloudinary.com/iprdnhzp/image/upload';
const PHOTOS: Record<string, string[]> = {
  '108': ['oud_woods_gzstsp', 'oud_woods2_nz8lf1'],
  '119': ['boss_oud_qymsoy'],
  '118': ['pure_cnt8ym'],
  '006': ['oud_cavaliere_bmlntx', 'oud_cavaliere2_fvxusa'],
  '114': ['leather_vpqcer'],
  '057': ['souvenir_indm0s'],
  '021': ['white_coast_uxcj9m'],
  '025': ['blue_parfum_cwpfzz'],
  '035': ['fire_n_heat_rznpwu'],
  '081': ['vip_black_fsq25i'],
  '029': ['legendary_lfls0a', 'absolute_avenger_wm9r3p'],
};
// Uploaded but not matched to a scent yet: all_oxed_formen, good_boy, into_the_blue

// Cloudinary delivery versions, taken from the uploaded files
const VERSION: Record<string, string> = {
  oud_woods_gzstsp: '1796805817', oud_woods2_nz8lf1: '1796805816', boss_oud_qymsoy: '1796805815',
  pure_cnt8ym: '1796805816', oud_cavaliere_bmlntx: '1796805816', oud_cavaliere2_fvxusa: '1796805816',
  leather_vpqcer: '1796805815', souvenir_indm0s: '1796805816', white_coast_uxcj9m: '1796805817',
  blue_parfum_cwpfzz: '1796805816', fire_n_heat_rznpwu: '1796805815', vip_black_fsq25i: '1796805817',
  legendary_lfls0a: '1796805815', absolute_avenger_wm9r3p: '1796805814',
};

const force = process.argv.includes('--force');

const run = async (): Promise<void> => {
  await connectDB();
  let attached = 0;
  for (const [code, ids] of Object.entries(PHOTOS)) {
    const images = ids.map((publicId) => ({ publicId, url: `${CLOUD}/v${VERSION[publicId]}/${publicId}.jpg` }));
    const filter = force ? { code } : { code, $or: [{ images: { $exists: false } }, { images: { $size: 0 } }] };
    const result = await Perfume.updateOne(filter, { $set: { images } });
    if (result.modifiedCount) attached += 1;
    console.log(`${code}: ${result.modifiedCount ? `${images.length} photo(s) attached` : 'skipped (not found, or already has photos)'}`);
  }
  console.log(`Done: photos attached to ${attached} perfumes.`);
};

run()
  .then(() => disconnectDB())
  .catch(async (error) => {
    console.error('Attaching photos failed:', error);
    await disconnectDB();
    process.exit(1);
  });
