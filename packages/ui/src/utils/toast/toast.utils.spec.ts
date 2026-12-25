import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { dismissToast, getToasts, subscribeToasts, toast } from './toast.utils'

function getTexts() {
  return getToasts().map(({ type, text }) => `${type}: ${text}`)
}

describe('toast', () => {
  beforeEach(() => {
    getToasts().forEach(({ id }) => dismissToast(id))
  })

  test('adds a message of each type after the ones before it', () => {
    toast.success('Added to cart')
    toast.error('Could not save the changes')

    expect(getTexts()).toEqual([
      'success: Added to cart',
      'error: Could not save the changes',
    ])
  })

  test('keeps three messages, the oldest leaves', () => {
    toast.success('First')
    toast.success('Second')
    toast.success('Third')
    toast.success('Fourth')

    expect(getTexts()).toEqual([
      'success: Second',
      'success: Third',
      'success: Fourth',
    ])
  })

  test('replaces the same type and text with a new message', () => {
    toast.success('Added to cart')
    toast.success('Saved')

    const [first] = getToasts()

    toast.success('Added to cart')

    expect(getTexts()).toEqual(['success: Saved', 'success: Added to cart'])
    expect(getToasts()[1]?.id).not.toBe(first?.id)
  })

  test('keeps the same text of another type', () => {
    toast.success('Saved')
    toast.error('Saved')

    expect(getTexts()).toEqual(['success: Saved', 'error: Saved'])
  })

  test('dismisses one message', () => {
    toast.success('Added to cart')
    toast.success('Saved')

    const [first] = getToasts()

    dismissToast(first?.id ?? 0)

    expect(getTexts()).toEqual(['success: Saved'])
  })

  test('tells a subscriber about a change until it leaves', () => {
    const listener = jest.fn()
    const unsubscribe = subscribeToasts(listener)

    toast.success('Added to cart')
    unsubscribe()
    toast.success('Saved')

    expect(listener).toHaveBeenCalledTimes(1)
  })
})
