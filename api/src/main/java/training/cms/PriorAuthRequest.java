package training.cms;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;
import java.util.List;

public record PriorAuthRequest(
    long id,
    String memberId,
    @JsonIgnore String memberName,
    String requestingNpi,
    String serviceCode,
    String serviceDescription,
    Priority priority,
    Status status,
    Instant submittedAt,
    Instant decidedAt,
    List<StatusEvent> history
) {
    public enum Priority {
        STANDARD,
        EXPEDITED,
    }

    public enum Status {
        SUBMITTED,
        IN_REVIEW,
        PENDED,
        APPROVED,
        DENIED,
        WITHDRAWN,
    }

    public record StatusEvent(Status status, Instant occurredAt) {}

    @JsonProperty
    public int targetHours() {
        return priority == Priority.EXPEDITED ? 72 : 7 * 24;
    }
}
