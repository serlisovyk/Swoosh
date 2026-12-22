import { createApp } from './app.factory.js'
import { getConfigService, getEnv } from './common/config/index.js'

async function bootstrap(): Promise<void> {
  const app = await createApp()

  await app.listen(getEnv(getConfigService(app), 'app.port'))
}

void bootstrap()
