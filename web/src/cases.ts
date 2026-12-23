export const statusNames = {
  SUBMITTED: "Submitted",
  IN_REVIEW: "In review",
  PENDED: "Pended",
  APPROVED: "Approved",
  DENIED: "Denied",
  WITHDRAWN: "Withdrawn",
} as const;

export type Status = keyof typeof statusNames;
export type StatusEvent = { status: Status; occurredAt: string };
export type PriorAuthRequest = {
  id: number;
  memberId: string;
  requestingNpi: string;
  serviceCode: string;
  serviceDescription: string;
  priority: "EXPEDITED" | "STANDARD";
  status: Status;
  submittedAt: string;
  decidedAt: string | null;
  targetHours: number;
  history: StatusEvent[];
};

export function lanesFor(requests: Pick<PriorAuthRequest, "status">[]) {
  const lanes: Status[] = ["SUBMITTED", "IN_REVIEW", "PENDED", "APPROVED", "DENIED"];
  if (requests.some((request) => request.status === "WITHDRAWN")) lanes.push("WITHDRAWN");
  return lanes;
}

export function turnaround(request: PriorAuthRequest, now: number) {
  const end = request.status === "WITHDRAWN" ? request.history.at(-1)?.occurredAt : request.decidedAt;
  const used = Math.max(0, ((end ? Date.parse(end) : now) - Date.parse(request.submittedAt)) / 3_600_000);
  return {
    hours: Math.floor(used),
    percent: Math.round((used / request.targetHours) * 100),
    target: request.targetHours === 168 ? "7 calendar days" : `${request.targetHours} hours`,
  };
}
