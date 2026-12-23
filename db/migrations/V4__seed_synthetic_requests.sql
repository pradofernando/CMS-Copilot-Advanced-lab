-- All timestamps are seconds relative to the hour this in-memory lab starts.
-- Negative offsets give every class the same mix of fresh and aging cases.
INSERT INTO prior_auth_requests
    (id, member_id, member_name, requesting_npi, service_code, service_description,
     priority, status, submitted_at, decided_at)
VALUES
    (1, 'SYN-M-000101', 'Demo Orbit-01', '9000000101', 'LAB-01', 'Mobility assessment', 'EXPEDITED', 'SUBMITTED', -16*3600, NULL),
    (2, 'SYN-M-000102', 'Demo Orbit-02', '9000000102', 'LAB-02', 'Home equipment fitting', 'STANDARD', 'IN_REVIEW', -79*3600, NULL),
    (3, 'SYN-M-000103', 'Demo Orbit-03', '9000000103', 'LAB-03', 'Imaging review', 'EXPEDITED', 'PENDED', -61*3600, NULL),
    (4, 'SYN-M-000104', 'Demo Orbit-04', '9000000104', 'LAB-04', 'Therapy evaluation', 'STANDARD', 'APPROVED', -144*3600, -27*3600),
    (5, 'SYN-M-000105', 'Demo Orbit-05', '9000000105', 'LAB-05', 'Remote monitoring', 'EXPEDITED', 'DENIED', -76*3600, -41*3600),
    (6, 'SYN-M-000106', 'Demo Orbit-06', '9000000106', 'LAB-06', 'Transport assistance', 'STANDARD', 'SUBMITTED', -46*3600, NULL),
    (7, 'SYN-M-000107', 'Demo Orbit-07', '9000000107', 'LAB-07', 'Hearing evaluation', 'EXPEDITED', 'IN_REVIEW', -55*3600, NULL),
    (8, 'SYN-M-000108', 'Demo Orbit-08', '9000000108', 'LAB-08', 'Rehabilitation visit', 'STANDARD', 'PENDED', -129*3600, NULL),
    (9, 'SYN-M-000109', 'Demo Orbit-09', '9000000109', 'LAB-09', 'Vision screening', 'EXPEDITED', 'APPROVED', -84*3600, -69*3600),
    (10, 'SYN-M-000110', 'Demo Orbit-10', '9000000110', 'LAB-10', 'Equipment renewal', 'STANDARD', 'DENIED', -96*3600, -4*3600),
    (11, 'SYN-M-000111', 'Demo Orbit-11', '9000000111', 'LAB-11', 'Sleep assessment', 'STANDARD', 'SUBMITTED', -2*3600, NULL),
    (12, 'SYN-M-000112', 'Demo Orbit-12', '9000000112', 'LAB-12', 'Support visit', 'STANDARD', 'IN_REVIEW', -137*3600, NULL),
    (13, 'SYN-M-000113', 'Demo Orbit-13', '9000000113', 'LAB-13', 'Specialist consult', 'EXPEDITED', 'PENDED', -81*3600, NULL),
    (14, 'SYN-M-000114', 'Demo Orbit-14', '9000000114', 'LAB-14', 'Device calibration', 'STANDARD', 'APPROVED', -112*3600, -55*3600),
    (15, 'SYN-M-000115', 'Demo Orbit-15', '9000000115', 'LAB-15', 'Follow-up imaging', 'STANDARD', 'DENIED', -160*3600, -31*3600),
    (16, 'SYN-M-000116', 'Demo Orbit-16', '9000000101', 'LAB-03', 'Imaging review', 'EXPEDITED', 'SUBMITTED', -37*3600, NULL),
    (17, 'SYN-M-000117', 'Demo Orbit-17', '9000000102', 'LAB-04', 'Therapy evaluation', 'STANDARD', 'IN_REVIEW', -34*3600, NULL),
    (18, 'SYN-M-000118', 'Demo Orbit-18', '9000000103', 'LAB-01', 'Mobility assessment', 'STANDARD', 'PENDED', -174*3600, NULL),
    (19, 'SYN-M-000119', 'Demo Orbit-19', '9000000104', 'LAB-02', 'Home equipment fitting', 'EXPEDITED', 'APPROVED', -65*3600, -14*3600),
    (20, 'SYN-M-000120', 'Demo Orbit-20', '9000000105', 'LAB-06', 'Transport assistance', 'STANDARD', 'DENIED', -90*3600, -64*3600),
    (21, 'SYN-M-000121', 'Demo Orbit-21', '9000000106', 'LAB-07', 'Hearing evaluation', 'STANDARD', 'SUBMITTED', -19*3600, NULL),
    (22, 'SYN-M-000122', 'Demo Orbit-22', '9000000107', 'LAB-08', 'Rehabilitation visit', 'EXPEDITED', 'IN_REVIEW', -27*3600, NULL),
    (23, 'SYN-M-000123', 'Demo Orbit-23', '9000000108', 'LAB-09', 'Vision screening', 'STANDARD', 'PENDED', -56*3600, NULL),
    (24, 'SYN-M-000124', 'Demo Orbit-24', '9000000109', 'LAB-10', 'Equipment renewal', 'STANDARD', 'APPROVED', -180*3600, -13*3600),
    (25, 'SYN-M-000125', 'Demo Orbit-25', '9000000110', 'LAB-05', 'Remote monitoring', 'EXPEDITED', 'DENIED', -105*3600, -45*3600),
    (26, 'SYN-M-000126', 'Demo Orbit-26', '9000000111', 'LAB-13', 'Specialist consult', 'STANDARD', 'SUBMITTED', -68*3600, NULL),
    (27, 'SYN-M-000127', 'Demo Orbit-27', '9000000112', 'LAB-14', 'Device calibration', 'STANDARD', 'IN_REVIEW', -21*3600, NULL),
    (28, 'SYN-M-000128', 'Demo Orbit-28', '9000000113', 'LAB-12', 'Support visit', 'EXPEDITED', 'PENDED', -44*3600, NULL),
    (29, 'SYN-M-000129', 'Demo Orbit-29', '9000000114', 'LAB-11', 'Sleep assessment', 'STANDARD', 'APPROVED', -64*3600, -24*3600),
    (30, 'SYN-M-000130', 'Demo Orbit-30', '9000000115', 'LAB-15', 'Follow-up imaging', 'STANDARD', 'DENIED', -153*3600, -51*3600);

INSERT INTO status_events (request_id, status, occurred_at)
SELECT id, 'SUBMITTED', submitted_at FROM prior_auth_requests;

INSERT INTO status_events (request_id, status, occurred_at)
SELECT id, 'IN_REVIEW', submitted_at + 2*3600 FROM prior_auth_requests
WHERE status <> 'SUBMITTED';

INSERT INTO status_events (request_id, status, occurred_at)
SELECT id, 'PENDED', submitted_at + 5*3600 FROM prior_auth_requests
WHERE status = 'PENDED';

INSERT INTO status_events (request_id, status, occurred_at)
SELECT id, status, decided_at FROM prior_auth_requests WHERE decided_at IS NOT NULL;
