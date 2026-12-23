import { afterEach, describe, expect, it, vi } from "vitest";
import { withdraw } from "./api";

describe("Withdraw", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([404, 405])("guides learners only for an unbuilt route (%i)", async (status) => {
    const post = vi.fn().mockResolvedValue(new Response(null, { status }));
    vi.stubGlobal("fetch", post);
    expect(await withdraw(3)).toBe("Not built yet (Level 2, step 4). Already built it? Restart your API.");
    expect(post).toHaveBeenCalledWith("/api/prior-auths/3/withdraw", { method: "POST" });
  });

  it("accepts success without a response body", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 204 }));
    expect(await withdraw(3)).toBeNull();
  });

  it.each([409, 500])("does not mask a real failure (%i)", async (status) => {
    vi.stubGlobal("fetch", async () => new Response(null, { status }));
    await expect(withdraw(3)).rejects.toThrow(/withdraw/i);
  });
});
