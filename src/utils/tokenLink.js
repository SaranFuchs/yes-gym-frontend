export function readLinkToken(location) {
  return new URLSearchParams(location.hash.slice(1)).get('token')||new URLSearchParams(location.search).get('token')||null
}
