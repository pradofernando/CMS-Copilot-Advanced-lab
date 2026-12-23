package training.cms;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import training.cms.PriorAuthRequest.Priority;
import training.cms.PriorAuthRequest.Status;
import training.cms.PriorAuthRequest.StatusEvent;

@Repository
class PriorAuthRepository {

    private static final String SELECT = """
    SELECT r.*, e.status AS event_status, e.occurred_at
    FROM prior_auth_requests r LEFT JOIN status_events e ON e.request_id = r.id
    """;
    private static final String ORDER = " ORDER BY r.id, e.occurred_at";

    private final JdbcTemplate jdbc;
    private final Instant origin = Instant.now().truncatedTo(ChronoUnit.HOURS);

    PriorAuthRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    List<PriorAuthRequest> findAll() {
        return jdbc.query(SELECT + ORDER, this::readCases);
    }

    Optional<PriorAuthRequest> find(long id) {
        return jdbc
            .query(SELECT + " WHERE r.id = ?" + ORDER, this::readCases, id)
            .stream()
            .findFirst();
    }

    boolean withdrawIfOpen(long id) {
        int updated = jdbc.update(
            """
            UPDATE prior_auth_requests SET status = 'WITHDRAWN'
            WHERE id = ? AND status IN ('SUBMITTED', 'IN_REVIEW', 'PENDED')
            """,
            id
        );
        if (updated == 0) {
            return false;
        }
        jdbc.update(
            "INSERT INTO status_events (request_id, status, occurred_at) VALUES (?, 'WITHDRAWN', ?)",
            id,
            origin.until(Instant.now(), ChronoUnit.SECONDS)
        );
        return true;
    }

    private List<PriorAuthRequest> readCases(ResultSet rows) throws SQLException {
        List<PriorAuthRequest> requests = new ArrayList<>();
        while (rows.next()) {
            long id = rows.getLong("id");
            if (requests.isEmpty() || requests.getLast().id() != id) {
                Long decided = rows.getObject("decided_at", Long.class);
                requests.add(
                    new PriorAuthRequest(
                        id,
                        rows.getString("member_id"),
                        rows.getString("member_name"),
                        rows.getString("requesting_npi"),
                        rows.getString("service_code"),
                        rows.getString("service_description"),
                        Priority.valueOf(rows.getString("priority")),
                        Status.valueOf(rows.getString("status")),
                        origin.plusSeconds(rows.getLong("submitted_at")),
                        decided == null ? null : origin.plusSeconds(decided),
                        new ArrayList<>()
                    )
                );
            }
            String status = rows.getString("event_status");
            if (status != null) {
                requests
                    .getLast()
                    .history()
                    .add(new StatusEvent(Status.valueOf(status), origin.plusSeconds(rows.getLong("occurred_at"))));
            }
        }
        return requests;
    }
}
