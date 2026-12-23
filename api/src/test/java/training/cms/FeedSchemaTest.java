package training.cms;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import javax.xml.transform.stream.StreamSource;
import javax.xml.validation.Validator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class FeedSchemaTest {

    private final Path directory = Path.of("..", "feeds");

    @Test
    void exportMatchesVendorSchema() throws Exception {
        Validator validator = FeedSummary.schema(directory).newValidator();
        validator.validate(new StreamSource(directory.resolve("vendor-export.xml").toFile()));
    }

    @Test
    void inspectorKeepsRecordsAndPointsToTheFirstInvalidStatus(@TempDir Path copy) throws Exception {
        Files.createDirectory(copy.resolve("schema"));
        Files.copy(directory.resolve("schema/vendor-export.xsd"), copy.resolve("schema/vendor-export.xsd"));
        var xml = Files.readString(directory.resolve("vendor-export.xml"));
        Files.writeString(
            copy.resolve("vendor-export.xml"),
            xml.replace("PENDED", "PENDNG").replace("APPROVED", "BAD")
        );

        var summary = FeedSummary.read(copy);
        assertThat(summary.valid()).isFalse();
        assertThat(summary.error().line()).isEqualTo(14);
        assertThat(summary.error().message()).contains("PENDNG");
        assertThat(summary.records().get(1)).containsEntry("authStatus", "PENDNG");
    }
}
