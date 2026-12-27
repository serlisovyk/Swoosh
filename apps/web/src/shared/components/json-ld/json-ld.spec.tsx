import { describe, expect, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { JsonLd } from './json-ld'

describe('JsonLd', () => {
  test('keeps a name with a closing tag inside its script', () => {
    const data = { name: '</script><script>alert(1)</script>' }

    const { container } = render(<JsonLd data={data} />)

    const script = container.querySelector('script')

    expect(script?.type).toBe('application/ld+json')
    expect(script?.innerHTML).not.toContain('<')
    expect(script?.innerHTML).toContain('\\u003c/script>')
    expect(JSON.parse(script?.innerHTML ?? '')).toEqual(data)
  })
})
