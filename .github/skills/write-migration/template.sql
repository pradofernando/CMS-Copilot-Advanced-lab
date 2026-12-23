-- Replace the example table and columns before creating the next migration.
CREATE TABLE example_items (
    id BIGINT PRIMARY KEY,
    request_id BIGINT NOT NULL REFERENCES prior_auth_requests(id)
);

CREATE INDEX idx_example_items_request_id ON example_items(request_id);
