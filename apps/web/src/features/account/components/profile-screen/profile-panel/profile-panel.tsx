'use client'

import { useState } from 'react'
import { Button } from '@swoosh/ui'
import { ProfileForm } from './profile-form'
import styles from '../../../styles/form.module.css'

export function ProfilePanel() {
  const [formKey, setFormKey] = useState(0)

  const resetForm = () => setFormKey(formKey + 1)

  return (
    <div className={styles.panel}>
      <ProfileForm key={formKey} />
      <Button variant="outline" onClick={resetForm}>
        Cancel
      </Button>
    </div>
  )
}
