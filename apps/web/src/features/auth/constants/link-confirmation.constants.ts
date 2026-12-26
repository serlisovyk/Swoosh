import { ROUTES } from '@/shared/config'
import type { LinkConfirmationTexts } from '../types'
import { CHANGE_DEAD_LINK, CONFIRM_DEAD_LINK } from './panel-notice.constants'

export const CONFIRM_EMAIL_TEXTS: LinkConfirmationTexts = {
  INTRO: 'Press the button to confirm the email of your account.',
  BUTTON: 'Confirm email',
  GUEST:
    'Sign in to the account this letter was sent to and confirm the email.',
  DONE: {
    title: 'Email confirmed',
    text: 'Thank you, the email of your account is confirmed.',
    link: { href: ROUTES.ACCOUNT, label: 'Go to account' },
  },
  DEAD_LINK: CONFIRM_DEAD_LINK,
}

export const CONFIRM_EMAIL_CHANGE_TEXTS: LinkConfirmationTexts = {
  INTRO: 'Press the button to move your account to the new email.',
  BUTTON: 'Confirm the new email',
  GUEST: 'Sign in to the account that asked for the new email and confirm it.',
  DONE: {
    title: 'Email changed',
    text: 'Your account now has the new email. Sign in with it from now on.',
    link: { href: ROUTES.ACCOUNT, label: 'Go to account' },
  },
  DEAD_LINK: CHANGE_DEAD_LINK,
  TAKEN: {
    title: 'The email is taken',
    text: 'Another account already uses this email, so yours keeps the old one.',
    link: { href: ROUTES.ACCOUNT_PROFILE, label: 'Choose another email' },
  },
}
