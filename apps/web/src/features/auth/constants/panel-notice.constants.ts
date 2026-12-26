import { ROUTES } from '@/shared/config'
import type { PanelNoticeProps } from '../types'

const DEAD_LINK: PanelNoticeProps = {
  title: 'The link no longer works',
  text: 'It has been used, has expired or was replaced by a newer one.',
}

const ACCOUNT_LINK_REASONS =
  'It has been used, has expired, was replaced by a newer one or was sent to another account.'

export const RESET_LETTER_SENT: PanelNoticeProps = {
  icon: 'mail',
  text: 'If there is an account with this email, we have sent it a letter with a link to set a new password. The link lives one hour.',
}

export const PASSWORD_CHANGED: PanelNoticeProps = {
  title: 'Password changed',
  text: 'Your new password is set. Sign in with it.',
  link: { href: ROUTES.SIGN_IN, label: 'Sign in' },
}

export const RESET_DEAD_LINK: PanelNoticeProps = {
  ...DEAD_LINK,
  link: { href: ROUTES.FORGOT_PASSWORD, label: 'Ask for a new link' },
}

export const CONFIRM_DEAD_LINK: PanelNoticeProps = {
  ...DEAD_LINK,
  text: ACCOUNT_LINK_REASONS,
  link: { href: ROUTES.ACCOUNT, label: 'Ask for a new link' },
}

export const CHANGE_DEAD_LINK: PanelNoticeProps = {
  ...DEAD_LINK,
  text: ACCOUNT_LINK_REASONS,
  link: { href: ROUTES.ACCOUNT_PROFILE, label: 'Ask for a new link' },
}
