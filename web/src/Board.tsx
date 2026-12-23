import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useRead, withdraw } from "./api";
import { lanesFor, statusNames, turnaround, type PriorAuthRequest, type StatusEvent } from "./cases";
import { Icon, LoadStatus, PageTitle } from "./ui";

const targetLabel = "Illustrative turnaround target for training";
const date = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function Clock({
  request,
  now,
  compact = false,
}: {
  request: PriorAuthRequest;
  now: number;
  compact?: boolean;
}) {
  const { hours, percent, target } = turnaround(request, now);
  return (
    <span className="clock" title={`${targetLabel}: ${target}`}>
      <span className="dial">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="21" />
          <circle cx="24" cy="24" r="21" pathLength="100" strokeDasharray={`${Math.min(percent, 100)} 100`} />
        </svg>
        {percent}%
      </span>
      <span>
        <b>{hours}h used</b>
        <small>of {compact && request.targetHours === 168 ? "7 days" : target}</small>
      </span>
    </span>
  );
}

function Drawer({
  id,
  now,
  close,
  changed,
}: {
  id: number;
  now: number;
  close: () => void;
  changed: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const detail = useRead<PriorAuthRequest>(`/api/prior-auths/${id}`);
  const history = useRead<StatusEvent[]>(`/api/prior-auths/${id}/history`);
  const request = detail.data;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useLayoutEffect(() => {
    const panel = dialog.current;
    panel?.showModal();
    return () => panel?.close();
  }, []);

  async function submit() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const guidance = await withdraw(id);
      if (guidance) {
        setMessage(guidance);
      } else {
        setMessage("Request withdrawn.");
        dialog.current?.querySelector("button")?.focus();
        detail.refresh();
        history.refresh();
        changed();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Withdrawal failed. Check your API.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      className="drawer"
      ref={dialog}
      aria-labelledby="case-title"
      onCancel={close}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      <article>
        <header>
          <div className="eyebrow">Case drawer / PA-{String(id).padStart(3, "0")}</div>
          <button className="outline" onClick={close} aria-label="Close case drawer">
            <Icon name="close" />
          </button>
        </header>
        <h2 id="case-title">{request?.serviceDescription ?? "Request details"}</h2>
        {!request ? (
          <LoadStatus {...detail} />
        ) : (
          <>
            <p className="drawer-state">
              {statusNames[request.status]} · {request.priority === "EXPEDITED" ? "Expedited" : "Standard"}
            </p>
            <dl>
              <div>
                <dt>Service code</dt>
                <dd>{request.serviceCode}</dd>
              </div>
              <div>
                <dt>Member ID</dt>
                <dd>{request.memberId}</dd>
              </div>
              <div>
                <dt>Requesting NPI</dt>
                <dd>{request.requestingNpi}</dd>
              </div>
              <div>
                <dt>Submitted</dt>
                <dd>{date.format(Date.parse(request.submittedAt))} ET</dd>
              </div>
              <div>
                <dt>Decided</dt>
                <dd>
                  {request.decidedAt ? `${date.format(Date.parse(request.decidedAt))} ET` : "No decision"}
                </dd>
              </div>
            </dl>
            <section className="budget">
              <h3>{targetLabel}</h3>
              <Clock request={request} now={now} />
            </section>
            <h3>Status history</h3>
            {history.data ? (
              <ol className="timeline">
                {history.data.map((event) => (
                  <li key={event.occurredAt}>
                    {statusNames[event.status]}
                    <time dateTime={event.occurredAt}>{date.format(Date.parse(event.occurredAt))} ET</time>
                  </li>
                ))}
              </ol>
            ) : (
              <LoadStatus {...history} />
            )}
            <footer>
              {request.status !== "WITHDRAWN" && (
                <button className="primary" aria-disabled={busy} onClick={submit}>
                  {busy ? "Withdrawing…" : "Withdraw"}
                </button>
              )}
              <p role="status">{message}</p>
            </footer>
          </>
        )}
      </article>
    </dialog>
  );
}

function navigate(event: KeyboardEvent<HTMLButtonElement>) {
  const button = event.currentTarget;
  const lane = button.closest(".lane");
  if (!lane) return;
  const index = Array.from(lane.querySelectorAll("button")).indexOf(button);
  const adjacent = event.key === "ArrowLeft" ? lane.previousElementSibling : lane.nextElementSibling;
  let next: Element | null | undefined;
  if (event.key === "ArrowUp") next = button.previousElementSibling;
  else if (event.key === "ArrowDown") next = button.nextElementSibling;
  else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const cards = adjacent?.querySelectorAll("button");
    if (cards) next = cards[Math.min(index, cards.length - 1)];
  } else return;
  if (next instanceof HTMLButtonElement) {
    event.preventDefault();
    next.focus();
  }
}

export function Board() {
  const cases = useRead<PriorAuthRequest[]>("/api/prior-auths");
  const [id, setId] = useState<number | null>(null);
  const movedCase = useRef<number | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const requests = cases.data;

  // The original button unmounts when the case changes lanes. Either the close or the refresh can finish first.
  useLayoutEffect(() => {
    if (id !== null || movedCase.current === null) return;
    const card = document.querySelector<HTMLButtonElement>(
      `[aria-labelledby="WITHDRAWN"] #case-${movedCase.current}`,
    );
    if (card) {
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: "nearest", inline: "nearest" });
      movedCase.current = null;
    }
  }, [id, requests]);

  return (
    <>
      <PageTitle title="Case board" action="Refresh" refresh={cases.refresh} />
      {!requests ? (
        <LoadStatus {...cases} />
      ) : (
        <>
          <p className="board-caption">
            <strong>{requests.length} requests</strong> <span>{targetLabel}</span>
          </p>
          <div className="lanes">
            {lanesFor(requests).map((status) => {
              const lane = requests.filter((request) => request.status === status);
              return (
                <section className="lane" key={status} aria-labelledby={status}>
                  <h2 id={status}>
                    {statusNames[status]} <span>{lane.length}</span>
                  </h2>
                  {lane.map((request) => (
                    <button
                      key={request.id}
                      id={`case-${request.id}`}
                      className="card"
                      onKeyDown={navigate}
                      onClick={() => setId(request.id)}
                    >
                      <span className="case-meta">
                        <code>PA-{String(request.id).padStart(3, "0")}</code>
                        {request.priority === "EXPEDITED" ? (
                          <span>
                            <Icon name="bolt" size={14} />
                            Expedited
                          </span>
                        ) : (
                          "Standard"
                        )}
                      </span>
                      <strong>{request.serviceDescription}</strong>
                      <Clock request={request} now={now} compact />
                    </button>
                  ))}
                </section>
              );
            })}
          </div>
        </>
      )}
      {id !== null && (
        <Drawer
          key={id}
          id={id}
          now={now}
          close={() => setId(null)}
          changed={() => {
            movedCase.current = id;
            cases.refresh();
          }}
        />
      )}
    </>
  );
}
