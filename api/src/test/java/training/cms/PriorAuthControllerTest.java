package training.cms;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class PriorAuthControllerTest {

    @Autowired
    TestRestTemplate http;

    @Test
    void readsCasesWithIllustrativeTargetsAndOrderedHistory() {
        var cases = http.getForObject("/api/prior-auths", JsonNode.class);
        assertThat(cases.size()).isEqualTo(30);
        assertThat(cases.get(0).get("targetHours").asInt()).isEqualTo(72);
        assertThat(cases.get(1).get("targetHours").asInt()).isEqualTo(168);
        var request = http.getForObject("/api/prior-auths/3", JsonNode.class);
        assertThat(request).isEqualTo(cases.get(2));
        assertThat(request.has("memberName")).isFalse();
        assertThat(request.get("decidedAt").isNull()).isTrue();
        var history = http.getForObject("/api/prior-auths/3/history", JsonNode.class);
        assertThat(history).isEqualTo(request.get("history"));
        assertThat(history.get(0).get("status").asText()).isEqualTo("SUBMITTED");
        assertThat(history.get(2).get("status").asText()).isEqualTo("PENDED");
    }

    @Test
    void preservesLegacyLookupsAndMissingCaseResponses() {
        var request = http.getForObject("/api/prior-auths/1", JsonNode.class);
        for (String path : new String[] { "/priorAuth/1", "/prior-auth/1", "/pa/1" }) {
            assertThat(http.getForObject(path, JsonNode.class)).isEqualTo(request);
        }
        var empty = http.getForEntity("/priorAuth/999", String.class);
        assertThat(empty.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(empty.getBody()).isNullOrEmpty();
        assertThat(http.getForEntity("/prior-auth/999", String.class).getStatusCode()).isEqualTo(
            HttpStatus.INTERNAL_SERVER_ERROR
        );
        for (String path : new String[] { "/api/prior-auths/999", "/pa/999", "/api/prior-auths/999/history" }) {
            var missing = http.getForEntity(path, ApiErrors.ApiError.class);
            assertThat(missing.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
            assertThat(missing.getBody()).isEqualTo(new ApiErrors.ApiError("NOT_FOUND", "Request 999 not found"));
        }
    }

    @Test
    void advertisesTheTrackAndReturnsTheParsedExport() {
        assertThat(http.getForObject("/api/lab/info", JsonNode.class).get("track").asText()).isEqualTo("java");
        var summary = http.getForObject("/api/feed/summary", JsonNode.class);
        assertThat(summary.get("records").size()).isEqualTo(3);
        assertThat(summary.get("xml").asText()).contains("<vendorExport>");
    }
}
