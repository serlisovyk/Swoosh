import { TELEGRAM_COMMANDS } from '@/common/telegram'

export const HELP_MESSAGE = [
  '🤖 Commands',
  ...TELEGRAM_COMMANDS.map(
    ({ command, description }) => `/${command} - ${description}`,
  ),
].join('\n')
