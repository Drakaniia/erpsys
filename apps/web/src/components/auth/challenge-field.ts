export function turnstileField(
  enabled: boolean,
  token: string,
): { "cf-turnstile-response": string } | Record<string, never> {
  return enabled ? { "cf-turnstile-response": token } : {};
}
