import { useApolloClient } from '@apollo/client/react'
import { useNavigate } from 'react-router'
import { Button } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { leaveGuestView } from '@/shared/session'
import styles from './guest-bar.module.css'

export function GuestBar() {
  const client = useApolloClient()
  const navigate = useNavigate()

  async function handleLeave() {
    await leaveGuestView(client)
    await navigate(ROUTES.SIGN_IN)
  }

  return (
    <div className={styles.bar}>
      <p className={styles.text}>
        You are looking around as a guest. Nothing can be changed, and buyers’
        details are hidden.
      </p>
      <Button variant="outline" onClick={() => void handleLeave()}>
        Leave
      </Button>
    </div>
  )
}
