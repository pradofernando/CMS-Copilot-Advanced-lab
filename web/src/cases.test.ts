import { expect, it } from "vitest";
import { lanesFor, turnaround, type PriorAuthRequest } from "./cases";

it("shows the extra lane only after the first withdrawal", () => {
  expect(lanesFor([{ status: "PENDED" }])).not.toContain("WITHDRAWN");
  expect(lanesFor([{ status: "WITHDRAWN" }])).toContain("WITHDRAWN");
});

it("stops an expedited clock at the decision, not at the current time", () => {
  const request: PriorAuthRequest = {
    id: 1,
    memberId: "SYN-M-000101",
    requestingNpi: "9000000101",
    serviceCode: "LAB-01",
    serviceDescription: "Mobility assessment",
    status: "APPROVED",
    priority: "EXPEDITED",
    targetHours: 72,
    history: [],
    submittedAt: "2026-01-01T00:00:00Z",
    decidedAt: "2026-01-02T12:00:00Z",
  };
  expect(turnaround(request, Date.parse("2026-01-05T00:00:00Z"))).toMatchObject({ hours: 36, percent: 50 });
});
