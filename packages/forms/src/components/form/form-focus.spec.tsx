import { afterEach, describe, expect, test } from '@jest/globals'
import { cleanup, render } from '@testing-library/react'
import { getInput, mockTurnstile } from '../../tests/utils'
import { FIELD_TYPE } from '../../constants'
import type { PageValues } from '../../tests/types'
import type { FormItem } from '../../types'

mockTurnstile()

const { Form } = await import('./form')

const FIELDS: FormItem<PageValues>[] = [
  { type: FIELD_TYPE.TEXT, name: 'title', label: 'Title' },
  { type: FIELD_TYPE.TEXT, name: 'address', label: 'Address', autoFocus: true },
]

describe('A field that takes the focus', () => {
  afterEach(cleanup)

  test('has it as soon as the form opens', () => {
    render(
      <Form
        fields={FIELDS}
        submitLabel="Send"
        onSubmit={async () => undefined}
      />,
    )

    expect(document.activeElement).toBe(getInput('Address'))
  })
})
