import { describe, expect, test } from '@jest/globals'
import { CSV_SEPARATOR } from '@/shared/constants'
import { markAsText, toCsv, toCsvTime } from '@/shared/utils'

const { COMMA, SEMICOLON } = CSV_SEPARATOR

const MARK = '\uFEFF'

function toLine(value: string): string {
  return toCsv(['Name'], [[value]], COMMA).slice(`${MARK}Name\r\n`.length, -2)
}

describe('toCsv', () => {
  test('starts with the mark of UTF-8 and ends every line', () => {
    const text = toCsv(['Name', 'City'], [['Žluťoučký', 'Kyiv']], COMMA)

    expect(text).toBe(`${MARK}Name,City\r\nŽluťoučký,Kyiv\r\n`)
  })

  test('gives only the headings without rows', () => {
    expect(toCsv(['Name', 'City'], [], SEMICOLON)).toBe(`${MARK}Name;City\r\n`)
  })

  test.each([
    ['a comma', 'a,b', '"a,b"'],
    ['a quote', 'the "Run"', '"the ""Run"""'],
    ['a line break', 'one\ntwo', '"one\ntwo"'],
    ['a line break of Windows', 'one\r\ntwo', '"one\r\ntwo"'],
    ['a carriage return', 'one\rtwo', '"one\rtwo"'],
    ['the other separator', 'a;b', 'a;b'],
  ])('writes a text with %s', (_, value, written) => {
    expect(toLine(value)).toBe(written)
  })

  test('quotes what holds the separator of the file', () => {
    const text = toCsv(['Text'], [['a;b'], ['a,b']], SEMICOLON)

    expect(text).toBe(`${MARK}Text\r\n"a;b"\r\na,b\r\n`)
  })

  test.each([
    ['=1+1', "'=1+1"],
    ['+1', "'+1"],
    ['-1', "'-1"],
    ['@sum', "'@sum"],
    ['\tone', "'\tone"],
    ['\rone', '"\'\rone"'],
    ['\none', '"\'\none"'],
    ['=a,"b"', '"\'=a,""b"""'],
  ])('never writes %j as a formula', (value, written) => {
    expect(toLine(value)).toBe(written)
  })

  test.each([
    ['a,=1+1', '"a,\'=1+1"'],
    ['a;=1+1', "a;'=1+1"],
    ['a\t=1+1', "a\t'=1+1"],
    ['a\n=1+1', '"a\n\'=1+1"'],
    ['a\r=1+1', '"a\r\'=1+1"'],
    ['a\r\n=1+1', '"a\r\n\'=1+1"'],
    ['a;+1', "a;'+1"],
    ['a;-1', "a;'-1"],
    ['a;@sum', "a;'@sum"],
    ['a;=1;=2', "a;'=1;'=2"],
    ['a;"=1+1', '"a;""\'=1+1"'],
    ['a;""@sum', '"a;""""\'@sum"'],
    ['\t=1', "'\t'=1"],
  ])('never lets %j start a formula after a separator', (value, written) => {
    expect(toLine(value)).toBe(written)
  })

  test.each([
    ['call me, +1 555', '"call me, +1 555"'],
    ['1+1=2', '1+1=2'],
    ['well-known', 'well-known'],
    ['jane@example.com', 'jane@example.com'],
    ['one; two - three', 'one; two - three'],
  ])('leaves the signs of %j as they are', (value, written) => {
    expect(toLine(value)).toBe(written)
  })

  test('writes numbers and amounts with a point after a comma', () => {
    const row = [42.5, -3, { cents: 12_990 }, { cents: 5 }, { cents: -129_900 }]

    const text = toCsv(['A', 'B', 'C', 'D', 'E'], [row], COMMA)

    expect(text).toContain('\r\n42.5,-3,129.90,0.05,-1299.00\r\n')
  })

  test('writes numbers and amounts with a comma after a semicolon', () => {
    const row = [42.5, 2026, { cents: 12_990 }, { cents: 0 }]

    const text = toCsv(['A', 'B', 'C', 'D'], [row], SEMICOLON)

    expect(text).toContain('\r\n42,5;2026;129,90;0,00\r\n')
  })

  test('writes nothing for null', () => {
    const text = toCsv(['A', 'B', 'C'], [[null, 0, null]], COMMA)

    expect(text).toContain('\r\n,0,\r\n')
  })
})

describe('markAsText', () => {
  test('keeps a long number from being rounded', () => {
    expect(toLine(markAsText('00123456789012345678'))).toBe(
      "'00123456789012345678",
    )
  })
})

describe('toCsvTime', () => {
  test('writes the minute in UTC', () => {
    const moment = new Date('2026-12-30T18:28:59+02:00')

    expect(toCsvTime(moment)).toBe('2026-12-30 16:28')
  })
})
