'use client'

import { useRef } from 'react'
import { Heading, LoadFailure, useOpen } from '@swoosh/ui'
import { sectionHeading } from '@/shared/styles'
import { useMyAddressQuery, useUpdateAddressMutation } from '../../queries'
import { AccountSkeleton } from '../account-skeleton'
import { AddressForm } from './address-form'
import { EmptyAddress } from './empty-address'
import { SavedAddress } from './saved-address'
import styles from '../../styles/form.module.css'

export function AddressScreen() {
  const { address, isLoading, errorMessage, retry } = useMyAddressQuery()
  const { deleteAddress, isDeleting } = useUpdateAddressMutation()
  const { isOpen, open, close } = useOpen()
  const headingRef = useRef<HTMLHeadingElement>(null)

  const viewTitle = address ? 'My delivery address' : 'My address'
  const title = isOpen ? 'Edit address' : viewTitle

  function handleOpenForm() {
    open()
    headingRef.current?.focus()
  }

  function handleShowAddress() {
    close()
    headingRef.current?.focus()
  }

  async function handleDelete() {
    const failure = await deleteAddress()

    if (!failure) handleShowAddress()
  }

  if (errorMessage) {
    return <LoadFailure message={errorMessage} onRetry={retry} />
  }

  if (isLoading) return <AccountSkeleton />

  return (
    <div className={styles.screen}>
      <Heading
        level={2}
        className={sectionHeading.sectionHeading}
        ref={headingRef}
        tabIndex={-1}
      >
        {title}
      </Heading>
      {isOpen && <AddressForm address={address} onClose={handleShowAddress} />}
      {!isOpen && !address && <EmptyAddress onAdd={handleOpenForm} />}
      {!isOpen && address && (
        <SavedAddress
          address={address}
          isDeleting={isDeleting}
          onEdit={handleOpenForm}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}
