package training.cms;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = "spring.datasource.url=jdbc:h2:mem:withdraw"
)
class WithdrawControllerTest {

    @Autowired
    TestRestTemplate http;

    @ParameterizedTest
    @ValueSource(ints = { 1, 2, 3 })
    void withdrawsOpenCasesExactlyOnce(int id) {
        String path = "/api/prior-auths/" + id;
        var before = http.getForObject(path + "/history", JsonNode.class);
        var response = http.postForEntity(path + "/withdraw", null, JsonNode.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        var request = response.getBody();
        assertThat(request.get("status").asText()).isEqualTo("WITHDRAWN");
        assertThat(request.get("decidedAt").isNull()).isTrue();
        var events = request.get("history");
        assertThat(events.size()).isEqualTo(before.size() + 1);
        for (int i = 0; i < before.size(); i++) {
            assertThat(events.get(i)).isEqualTo(before.get(i));
        }
        assertThat(events.get(before.size()).get("status").asText()).isEqualTo("WITHDRAWN");
        assertThat(http.postForEntity(path + "/withdraw", null, String.class).getStatusCode()).isEqualTo(
            HttpStatus.CONFLICT
        );
        assertThat(http.getForObject(path + "/history", JsonNode.class)).isEqualTo(events);
        assertThat(http.getForObject(path, JsonNode.class)).isEqualTo(request);
        assertThat(http.getForObject("/api/prior-auths", JsonNode[].class)).contains(request);
    }

    @ParameterizedTest
    @ValueSource(ints = { 4, 5 })
    void rejectsDecisionsWithoutChangingHistory(int id) {
        String path = "/api/prior-auths/" + id;
        var before = http.getForObject(path, JsonNode.class);
        var response = http.postForEntity(path + "/withdraw", null, ApiErrors.ApiError.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(response.getBody()).isEqualTo(
            new ApiErrors.ApiError("CONFLICT", "Request " + id + " cannot be withdrawn")
        );
        assertThat(http.getForObject(path, JsonNode.class)).isEqualTo(before);
    }

    @Test
    void unknownRequestHasTheStandardError() {
        var response = http.postForEntity("/api/prior-auths/999/withdraw", null, ApiErrors.ApiError.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).isEqualTo(new ApiErrors.ApiError("NOT_FOUND", "Request 999 not found"));
    }
}
