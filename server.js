import 'dotenv/config'
import colors from "colors"
import app from './src/app.js'
import { connectDB } from './src/config/database.js'
import config from './src/config/index.js'

const server = async () => {
  await connectDB()

  app.listen(config.server.port, () => {
    console.log(`Server running on port ${config.server.port}`)
  })
}

server()