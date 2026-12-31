import { createElement } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, toPlainText } from 'react-email'
import { StaffInvitationTemplate } from '@/common/email/templates/staff-invitation'

const INVITATION_URL = 'http://localhost:5200/accept-invitation?token=a-token'

async function renderText(role: 'MANAGER' | 'ADMIN'): Promise<string> {
  const html = await render(
    createElement(StaffInvitationTemplate, {
      invitationUrl: INVITATION_URL,
      role,
    }),
  )

  return toPlainText(html)
}

describe('StaffInvitationTemplate', () => {
  test.each([
    ['MANAGER', 'as a manager.'],
    ['ADMIN', 'as an administrator.'],
  ] as const)('invites a %s and links to the password', async (role, words) => {
    const text = await renderText(role)

    expect(text.replaceAll('\n', ' ')).toContain(words)
    expect(text).toContain('Set a password')
    expect(text).toContain(INVITATION_URL)
  })

  test('says how long the link lives and what a stranger does', async () => {
    const text = await renderText('MANAGER')

    expect(text).toContain('3 days')
    expect(text).toContain('works once')
    expect(text).toContain('did not expect it')
  })
})
