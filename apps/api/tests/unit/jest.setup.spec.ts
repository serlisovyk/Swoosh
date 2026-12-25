import { describe, expect, jest, test } from '@jest/globals'
import { SITEVERIFY_URL } from '@/common/captcha'

describe('jest.setup', () => {
  test('refuses a call to the internet and names the address', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {})

    await expect(fetch(SITEVERIFY_URL)).rejects.toThrow(
      `No stand-in for ${SITEVERIFY_URL}`,
    )
    expect(log).toHaveBeenCalledWith(expect.stringContaining(SITEVERIFY_URL))

    log.mockRestore()
  })
})
