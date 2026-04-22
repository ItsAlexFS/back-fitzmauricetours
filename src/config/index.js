const config = {
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV,
  },
  database: {
    uri: process.env.MONGODB_URI,
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiration: process.env.JWT_EXPIRATION || '7d',
  },
}

export default config