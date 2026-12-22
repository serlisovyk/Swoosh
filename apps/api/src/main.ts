import { getConfigService, getEnv } from '@/common/config'
import { createApp } from './app.factory'

async function bootstrap(): Promise<void> {
  const app = await createApp()

  await app.listen(getEnv(getConfigService(app), 'app.port'))
}

void bootstrap()
