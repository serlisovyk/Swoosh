export function getAriaCurrent(pathname: string, href: string) {
  if (pathname === href) {
    return 'page'
  }

  if (pathname.startsWith(`${href}/`)) {
    return 'true'
  }

  return
}
