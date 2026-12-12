process.env.DATABASE_URL = process.env.DATABASE_URL ?? "file:./test-e2e.db";
process.env.JWT_SECRET = "test-secret-key-1234";
process.env.JWT_EXPIRES_IN = "1h";
process.env.PORT = "0";
process.env.CORS_ORIGINS = "http://localhost:3000";
