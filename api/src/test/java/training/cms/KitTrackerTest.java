package training.cms;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class KitTrackerTest {

    @Test
    void distinguishesAbsentIncompleteAndValidFiles(@TempDir Path root) throws Exception {
        var github = Files.createDirectories(root.resolve(".github"));
        var agents = Files.createDirectories(github.resolve("agents"));
        var reviewer = agents.resolve("cms-reviewer.agent.md");
        var workflow = Files.createDirectories(github.resolve("workflows")).resolve("ci.yml");
        var skill = Files.createDirectories(github.resolve("skills/add-endpoint")).resolve("SKILL.md");
        Files.writeString(agents.resolve("other.agent.md"), "Not on the list");
        Files.writeString(reviewer, "---\ntools: [read, search, edit]\n---");
        Files.writeString(skill, "---\nname: wrong\ndescription: Add a route\n---");
        Files.writeString(workflow, "jobs:\n  ci:\n    steps:\n      - run: npm run build\n# test lint xmllint");

        var incomplete = KitTracker.inspect(root);
        assertThat(incomplete).hasSize(7).noneMatch(KitTracker.Item::valid);
        assertThat(incomplete).filteredOn(KitTracker.Item::present).hasSize(3);

        Files.writeString(reviewer, "---\r\ntools: ['search', 'read']\r\n---");
        Files.writeString(skill, "---\nname: add-endpoint\ndescription: Add a route\n---");
        Files.writeString(
            workflow,
            """
            jobs:
              ci:
                steps:
                  - run: ./mvnw -B test
                  - run: npm run lint
                  - run: xmllint --noout --schema feeds/schema/vendor-export.xsd feeds/vendor-export.xml
            """
        );
        assertThat(KitTracker.inspect(root)).filteredOn(KitTracker.Item::valid).hasSize(3);
    }
}
