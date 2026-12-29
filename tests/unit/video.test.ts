import { generateKeyPairSync, verify } from "node:crypto";
import { afterEach, expect, test, vi } from "vitest";
import { muxConfigured, signClassVideo, tokenExpiry } from "@/lib/mux";

afterEach(() => vi.unstubAllEnvs());

test("video links last 4 hours, but never past midnight in India", () => {
  const morning = new Date("2027-01-06T04:30:00Z");
  expect(tokenExpiry(morning)).toBe(morning.getTime() / 1000 + 4 * 3600);
  expect(tokenExpiry(new Date("2027-01-06T16:30:00Z"))).toBe(
    Date.parse("2027-01-06T23:59:59+05:30") / 1000,
  );
});

test("each level gets its own video, signed with our key", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  vi.stubEnv("MUX_JUNIOR_PLAYBACK_ID", "");
  vi.stubEnv("MUX_SENIOR_PLAYBACK_ID", "senior-video");
  vi.stubEnv("MUX_SIGNING_KEY_ID", "key");
  vi.stubEnv("MUX_SIGNING_PRIVATE_KEY", Buffer.from(pem).toString("base64"));

  expect(muxConfigured("junior")).toBe(false);
  expect(muxConfigured("senior")).toBe(true);
  const video = signClassVideo("senior");
  const [head, body, signature] = video.tokens.playback.split(".");
  expect(JSON.parse(Buffer.from(body, "base64url").toString())).toMatchObject({
    sub: "senior-video",
    aud: "v",
  });
  expect(
    verify(
      "sha256",
      Buffer.from(`${head}.${body}`),
      publicKey,
      Buffer.from(signature, "base64url"),
    ),
  ).toBe(true);
});
