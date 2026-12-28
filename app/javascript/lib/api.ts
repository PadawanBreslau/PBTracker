interface ApiErrors {
  errors?: Record<string, string[]>
}

export async function api<T>(
  url: string,
  method = "GET",
  body?: FormData,
): Promise<T> {
  const token = document.querySelector<HTMLMetaElement>(
    'meta[name="csrf-token"]',
  )?.content
  const response = await fetch(url, {
    method,
    body,
    credentials: "same-origin",
    headers: { Accept: "application/json", "X-CSRF-Token": token ?? "" },
  })

  if (response.ok)
    return response.status === 204
      ? (undefined as T)
      : ((await response.json()) as T)
  const data = (await response.json().catch(() => ({}))) as ApiErrors
  const errors = Object.values(data.errors ?? {}).flat()
  throw new Error(
    errors.join(", ") || `Nie udało się zapisać (${response.status}).`,
  )
}
