CREATE TABLE prior_auth_requests (
    id BIGINT PRIMARY KEY,
    member_id VARCHAR(20) NOT NULL,
    member_name VARCHAR(48) NOT NULL,
    requesting_npi VARCHAR(10) NOT NULL,
    service_code VARCHAR(16) NOT NULL,
    service_description VARCHAR(100) NOT NULL,
    priority VARCHAR(12) NOT NULL CHECK (priority IN ('STANDARD', 'EXPEDITED')),
    status VARCHAR(20) NOT NULL,
    submitted_at BIGINT NOT NULL,
    decided_at BIGINT,
    CHECK (decided_at IS NULL OR decided_at >= submitted_at)
);
