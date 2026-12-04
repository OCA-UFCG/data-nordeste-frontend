import { describe, expect, it, vi } from "vitest";
import { loadOptionalCard } from "@/features/panels/optionalCardQuery";

describe("loadOptionalCard", () => {
  it("returns the result of a query that succeeds", async () => {
    await expect(
      loadOptionalCard("balanca", "serie", Promise.resolve([1])),
    ).resolves.toEqual([1]);
  });

  it("logs the panel event and returns null when the query fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      loadOptionalCard(
        "balanca",
        "serie",
        Promise.reject(new Error("timeout")),
      ),
    ).resolves.toBeNull();
    expect(JSON.parse(log.mock.calls[0][0] as string)).toEqual({
      event: "balanca_card_query_failed",
      card: "serie",
      message: "timeout",
    });
  });
});
