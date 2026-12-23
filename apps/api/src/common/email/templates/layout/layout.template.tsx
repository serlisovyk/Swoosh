import type { PropsWithChildren } from 'react'
import { Body, Container, Head, Heading, Html } from 'react-email'
import { SHOP_NAME } from '@swoosh/shared'
import { BODY_STYLE, CONTAINER_STYLE } from './layout.styles'

export function LayoutTemplate({ children }: PropsWithChildren) {
  return (
    <Html lang="ru">
      <Head />
      <Body lang="ru" style={BODY_STYLE}>
        <Container style={CONTAINER_STYLE}>
          <Heading>{SHOP_NAME}</Heading>
          {children}
        </Container>
      </Body>
    </Html>
  )
}
