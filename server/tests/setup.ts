// Must be imported before anything from src/, because src/config/env.ts reads process.env on load.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ||= 'test_secret_test_secret_test_secret_123';
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/unused';
process.env.WHATSAPP_NUMBER = '254700000000';
process.env.INSTAGRAM_HANDLE = 'test_handle';
process.env.ADMIN_SETUP_KEY = '';
// Fake Cloudinary account. The tests never reach Cloudinary: the network call is replaced where it matters.
process.env.CLOUDINARY_URL = 'cloudinary://123456:abcd@testcloud';
process.env.CLOUDINARY_FOLDER = 'spectraguide/perfumes';
