import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { findAboutPhoto } from "@/lib/about-photo";

describe("foto da página sobre", () => {
  let publicDir: string;

  beforeEach(() => {
    publicDir = mkdtempSync(join(tmpdir(), "public-ficticio-"));
  });

  afterEach(() => rmSync(publicDir, { recursive: true, force: true }));

  it("não devolve endereço enquanto o arquivo não existe", () => {
    expect(findAboutPhoto(publicDir)).toBeNull();
  });

  it("devolve o endereço público quando o arquivo existe", () => {
    writeFileSync(join(publicDir, "gleydson-santos.jpg"), "foto fictícia");

    expect(findAboutPhoto(publicDir)).toBe("/gleydson-santos.jpg");
  });
});
