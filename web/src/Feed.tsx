import { useRead } from "./api";
import { Icon, LoadStatus, PageTitle } from "./ui";

type Summary = {
  xml: string;
  valid: boolean;
  error: { line: number; message: string } | null;
  records: Record<string, string>[];
};

export function Feed() {
  const result = useRead<Summary>("/api/feed/summary");
  const feed = result.data;
  return (
    <>
      <PageTitle title="Feed inspector" action="Recheck feed" refresh={result.refresh} />
      {!feed ? (
        <LoadStatus {...result} />
      ) : (
        <>
          <div className="verdict sheet" role="status">
            <strong className={feed.valid ? "pass" : "fail"}>
              <Icon name={feed.valid ? "check" : "close"} size={26} />
              {feed.valid ? "PASS" : "FAIL"}
            </strong>
            <div>
              <h2>Schema validation</h2>
              {feed.error ? (
                <p>
                  <b>Line {feed.error.line}:</b> {feed.error.message}
                </p>
              ) : (
                <p>All {feed.records.length} records match vendor-export.xsd.</p>
              )}
            </div>
          </div>
          <div className="inspection">
            <section className="sheet source">
              <h2>
                <Icon name="feed" />
                vendor-export.xml
              </h2>
              <pre tabIndex={0} aria-label="XML source with line numbers">
                {feed.xml
                  .trimEnd()
                  .split(/\r?\n/)
                  .map((line, index) => (
                    <span key={index} className={feed.error?.line === index + 1 ? "fault" : ""}>
                      <span aria-hidden="true">{index + 1}</span>
                      {line}
                      {"\n"}
                    </span>
                  ))}
              </pre>
            </section>
            <section className="parsed">
              <h2>
                Parsed records <span>{feed.records.length}</span>
              </h2>
              {feed.records.length === 0 && <p>No records could be parsed.</p>}
              {feed.records.map((record, index) => (
                <article className="sheet" key={index}>
                  <h3>Record {String(index + 1).padStart(2, "0")}</h3>
                  <dl>
                    {Object.entries(record).map(([field, text]) => (
                      <div key={field}>
                        <dt>{field}</dt>
                        <dd>{text}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </section>
          </div>
        </>
      )}
    </>
  );
}
