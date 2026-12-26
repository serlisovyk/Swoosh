import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, test } from '@jest/globals'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installSliderStubs, layOutSliders } from '@ui/tests/utils/slider'
import { Slider } from './slider'

const ONE_IN_VIEW = { listWidth: 300, slideWidth: 300 }
const THREE_IN_VIEW = { listWidth: 300, slideWidth: 100 }

const PAIRS = ['First', 'Second', 'Third', 'Fourth']

function renderPairs(props: { hasArrows?: boolean; hasDashes?: boolean } = {}) {
  return render(
    <Slider aria-label="Pairs" {...props}>
      {PAIRS.map((pair) => (
        <a key={pair} href={`#${pair}`}>
          {pair}
        </a>
      ))}
    </Slider>,
  )
}

function getList() {
  return screen.getByRole('list', { name: 'Pairs' })
}

function getArrow(name: 'Previous slide' | 'Next slide') {
  return screen.getByRole('button', { name })
}

function getDot(slide: number) {
  return screen.getByRole('button', { name: `Show slide ${slide}` })
}

function isOff(name: 'Previous slide' | 'Next slide') {
  return getArrow(name).getAttribute('aria-disabled') === 'true'
}

function scrollList(scrollLeft: number) {
  getList().scrollLeft = scrollLeft
  fireEvent.scroll(getList())
}

function getDashes(container: HTMLElement) {
  return [...container.querySelectorAll('.dash')]
}

function findCurrentDash(container: HTMLElement) {
  return getDashes(container).findIndex((dash) =>
    dash.hasAttribute('data-current'),
  )
}

describe('Slider', () => {
  beforeEach(() => {
    installSliderStubs()
    layOutSliders(ONE_IN_VIEW)
  })

  test('is a named list that scrolls by keys before JavaScript', () => {
    const markup = renderToStaticMarkup(
      <Slider aria-label="Pairs" hasDashes>
        <span>First</span>
        <span>Second</span>
      </Slider>,
    )

    expect(markup).toContain('aria-label="Pairs"')
    expect(markup).toContain('tabindex="0"')
    expect(markup.match(/<li/g)).toHaveLength(2)
    expect(markup).not.toContain('<button')
    expect(markup).not.toContain('dash')
  })

  test('gives every child its own slide and skips what is not shown', () => {
    render(
      <Slider aria-label="Pairs">
        <span>First</span>
        {false}
        <span>Second</span>
      </Slider>,
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  test('moves one slide by an arrow and turns it off at the edge', () => {
    renderPairs()

    expect(isOff('Previous slide')).toBe(true)
    expect(isOff('Next slide')).toBe(false)

    fireEvent.click(getArrow('Next slide'))

    expect(getList().scrollLeft).toBe(300)
    expect(isOff('Previous slide')).toBe(false)

    fireEvent.click(getArrow('Previous slide'))

    expect(getList().scrollLeft).toBe(0)
    expect(isOff('Previous slide')).toBe(true)
  })

  test('keeps the focus on an arrow that turns off', () => {
    renderPairs()
    scrollList(600)

    getArrow('Next slide').focus()
    fireEvent.click(getArrow('Next slide'))

    expect(isOff('Next slide')).toBe(true)
    expect(document.activeElement).toBe(getArrow('Next slide'))

    fireEvent.click(getArrow('Next slide'))

    expect(getList().scrollLeft).toBe(900)
  })

  test('follows a scroll that no arrow made', () => {
    const { container } = renderPairs({ hasDashes: true })

    scrollList(890)

    expect(findCurrentDash(container)).toBe(3)
    expect(isOff('Next slide')).toBe(true)
    expect(isOff('Previous slide')).toBe(false)
  })

  test('has a dash for every place it can stop at', () => {
    layOutSliders(THREE_IN_VIEW)
    const { container } = renderPairs({ hasDashes: true })

    expect(getDashes(container)).toHaveLength(2)

    fireEvent.click(getArrow('Next slide'))

    expect(findCurrentDash(container)).toBe(1)
    expect(isOff('Next slide')).toBe(true)
  })

  test('shows dashes only when asked, and only to the eye', () => {
    const { container } = renderPairs()

    expect(getDashes(container)).toHaveLength(0)

    const { container: withDashes } = renderPairs({ hasDashes: true })
    const dashes = withDashes.querySelector('.dashes')

    expect(dashes?.getAttribute('aria-hidden')).toBe('true')
    expect(dashes?.querySelector('button')).toBeNull()
  })

  test('has no arrows when they are turned off', () => {
    renderPairs({ hasArrows: false, hasDashes: true })

    expect(screen.queryByRole('button')).toBeNull()
    expect(getList().tabIndex).toBe(0)
  })

  test('puts its heading before the arrows', () => {
    render(
      <Slider aria-label="Pairs" heading={<h2>Similar pairs</h2>}>
        <span>First</span>
        <span>Second</span>
      </Slider>,
    )
    const heading = screen.getByRole('heading', { name: 'Similar pairs' })

    const order = heading.compareDocumentPosition(getArrow('Previous slide'))

    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test('has only its heading when every slide fits', () => {
    layOutSliders(THREE_IN_VIEW)

    const { container } = render(
      <Slider aria-label="Pairs" heading={<h2>Similar pairs</h2>} hasDashes>
        <span>First</span>
        <span>Second</span>
      </Slider>,
    )

    expect(screen.getByRole('heading')).toBeDefined()
    expect(screen.queryByRole('button')).toBeNull()
    expect(getDashes(container)).toHaveLength(0)
    expect(getList().hasAttribute('tabindex')).toBe(false)
    expect(getList().hasAttribute('data-fits')).toBe(true)
  })

  test('counts again when its size changes', () => {
    const { container } = renderPairs({ hasDashes: true })

    act(() => layOutSliders({ listWidth: 400, slideWidth: 100 }))

    expect(screen.queryByRole('button')).toBeNull()
    expect(getDashes(container)).toHaveLength(0)

    act(() => layOutSliders(THREE_IN_VIEW))

    expect(getDashes(container)).toHaveLength(2)
    expect(getArrow('Next slide')).toBeDefined()
  })

  test('counts again when its slides change', () => {
    const { rerender } = renderPairs()

    rerender(
      <Slider aria-label="Pairs">
        <span>First</span>
      </Slider>,
    )

    expect(screen.queryByRole('button')).toBeNull()
  })

  test('names what its arrows move', () => {
    renderPairs()

    expect(getArrow('Next slide').getAttribute('aria-controls')).toBe(
      getList().id,
    )
  })

  test('puts the round arrows after the slides', () => {
    render(
      <Slider aria-label="Pairs" variant="round">
        <span>First</span>
        <span>Second</span>
      </Slider>,
    )

    const order = getList().compareDocumentPosition(getArrow('Next slide'))

    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test('moves to the slide of a round dot and marks it', () => {
    render(
      <Slider aria-label="Pairs" variant="round" hasDashes>
        <span>First</span>
        <span>Second</span>
        <span>Third</span>
      </Slider>,
    )

    fireEvent.click(getDot(3))

    expect(getList().scrollLeft).toBe(600)
    expect(getDot(3).getAttribute('aria-current')).toBe('true')
    expect(getDot(1).hasAttribute('aria-current')).toBe(false)
  })

  test('has no accessibility violations with round controls', async () => {
    const { container } = render(
      <Slider aria-label="Pairs" variant="round" hasDashes>
        <span>First</span>
        <span>Second</span>
      </Slider>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })

  test('has no accessibility violations', async () => {
    const { container } = renderPairs({ hasDashes: true })

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
