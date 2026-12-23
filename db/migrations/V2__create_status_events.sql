CREATE TABLE status_events (
    request_id BIGINT NOT NULL REFERENCES prior_auth_requests(id),
    status VARCHAR(20) NOT NULL,
    occurred_at BIGINT NOT NULL,
    PRIMARY KEY (occurred_at, request_id)
);

CREATE INDEX idx_status_events_request_id ON status_events(request_id);
