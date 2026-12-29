import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

const blockingImpacts = new Set(["serious", "critical"]);

/**
 * Violações sérias e críticas da página, uma por elemento, no formato
 * "regra: texto do elemento" (ou o nome da tag, quando não há texto).
 * O texto é usado no lugar do seletor para não depender de classes CSS.
 */
export async function findSeriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const blocking = violations.filter((violation) => blockingImpacts.has(violation.impact ?? ""));

  return Promise.all(
    blocking.flatMap((violation) =>
      violation.nodes.map(async (node) => {
        const label = await page
          .locator(node.target.join(" "))
          .first()
          .evaluate((element) => element.textContent?.trim() || element.tagName.toLowerCase());
        return `${violation.id}: ${label}`;
      }),
    ),
  );
}
