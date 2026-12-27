'use client'

import { useRef } from 'react'
import { Heading } from '@swoosh/ui'
import { LoadFailure } from '@/shared/components'
import { useOpen } from '@/shared/hooks'
import { useMyAddressQuery, useUpdateAddressMutation } from '../../queries'
import { AccountSkeleton } from '../account-skeleton'
import { AddressForm } from './address-form'
import { EmptyAddress } from './empty-address'
import { SavedAddress } from './saved-address'
import styles from '../../styles/form.module.css'
import headingStyles from '@/shared/styles/section-heading.module.css'

export function AddressScreen() {
  const { address, isLoading, errorMessage, retry } = useMyAddressQuery()
  const { deleteAddress, isDeleting } = useUpdateAddressMutation()
  const { isOpen, open, close } = useOpen()
  const headingRef = useRef<HTMLHeadingElement>(null)

  const viewTitle = address ? 'My delivery address' : 'My address'
  const title = isOpen ? 'Edit address' : viewTitle

  function openForm() {
    open()
    headingRef.current?.focus()
  }

  function showAddress() {
    close()
    headingRef.current?.focus()
  }

  async function handleDelete() {
    const failure = await deleteAddress()

    if (!failure) showAddress()
  }

  if (errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={retry} />
  }

  if (isLoading) return <AccountSkeleton />

  return (
    <div className={styles.screen}>
      <Heading
        level={2}
        className={headingStyles.sectionHeading}
        ref={headingRef}
        tabIndex={-1}
      >
        {title}
      </Heading>
      {isOpen && <AddressForm address={address} onClose={showAddress} />}
      {!isOpen && !address && <EmptyAddress onAdd={openForm} />}
      {!isOpen && address && (
        <SavedAddress
          address={address}
          isDeleting={isDeleting}
          onEdit={openForm}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}
