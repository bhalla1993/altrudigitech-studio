export const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' }

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS })
}