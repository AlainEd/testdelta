export type DecodedJwt<TPayload = unknown> = TPayload;

const base64UrlToBase64 = (input: string) => {
  const padded = input.padEnd(
    input.length + ((4 - (input.length % 4)) % 4),
    "="
  );

  return padded.replace(/-/g, "+").replace(/_/g, "/");
};

const decodeBase64 = (value: string) => {
  if (typeof window === "undefined") {
    return Buffer.from(value, "base64").toString("utf-8");
  }

  const binary = atob(value);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const decoder = new TextDecoder("utf-8");

  return decoder.decode(bytes);
};

export const decodeJwt = <TPayload = unknown>(
  token: string
): DecodedJwt<TPayload> | null => {
  if (!token) return null;

  const [, payloadSegment] = token.split(".");

  if (!payloadSegment) return null;

  try {
    const base64Payload = base64UrlToBase64(payloadSegment);
    const jsonPayload = decodeBase64(base64Payload);

    return JSON.parse(jsonPayload) as TPayload;
  } catch (error) {
    console.error("Failed to decode JWT payload", error);
    return null;
  }
};

