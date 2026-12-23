package training.cms;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class KitTrackerTest {

    @Test
    void invalidUtf8OnlyMarksTheAffectedItemIncomplete(@TempDir Path root) throws Exception {
        var agents = Files.createDirectories(root.resolve(".github/agents"));
        Files.write(root.resolve(".github/copilot-instructions.md"), new byte[] { (byte) 0xff });
        Files.writeString(agents.resolve("test-writer.agent.md"), "Write tests.");

        assertThat(KitTracker.inspect(root))
            .hasSize(7)
            .filteredOn(KitTracker.Item::present)
            .containsExactlyInAnyOrder(
                new KitTracker.Item(".github/copilot-instructions.md", true, false),
                new KitTracker.Item(".github/agents/test-writer.agent.md", true, true)
            );
    }

    @Test
    void ignoresUtf8BomBeforeFrontmatter(@TempDir Path root) throws Exception {
        var agents = Files.createDirectories(root.resolve(".github/agents"));
        Files.writeString(agents.resolve("cms-reviewer.agent.md"), "\uFEFF---\r\ntools: [read, search]\r\n---");

        assertThat(KitTracker.inspect(root)).contains(
            new KitTracker.Item(".github/agents/cms-reviewer.agent.md", true, true)
        );
    }

    @Test
    void scopesMatchRealFilesAtAnyDepthAndSkipGeneratedFolders(@TempDir Path root) throws Exception {
        var instructions = Files.createDirectories(root.resolve(".github/instructions"));
        var java = instructions.resolve("java.instructions.md");
        var web = instructions.resolve("typescript.instructions.md");
        Files.writeString(java, "---\napplyTo: 'api/**/*.java'\n---");
        Files.writeString(web, "---\napplyTo: 'web/src/**/*.ts, web/src/**/*.tsx'\n---");
        for (var skip : List.of(".git", "node_modules", ".venv", "target", "dist")) {
            var ignored = Files.createDirectories(root.resolve("api").resolve(skip));
            Files.createFile(ignored.resolve("OnlyHere.java"));
        }
        Files.createDirectories(root.resolve("web/src/NotAFile.ts"));
        assertThat(KitTracker.inspect(root))
            .filteredOn(KitTracker.Item::present)
            .hasSize(2)
            .noneMatch(KitTracker.Item::valid);

        Files.createFile(root.resolve("api/App.java"));
        Files.createFile(Files.createDirectories(root.resolve("web/src/views")).resolve("Home.tsx"));
        assertThat(KitTracker.inspect(root)).filteredOn(KitTracker.Item::valid).hasSize(2);
    }

    @Test
    void reviewerRequiresReadAndSearchAndOnlyAllowsHandoffAsAnExtra(@TempDir Path root) throws Exception {
        var file = Files.createDirectories(root.resolve(".github/agents")).resolve("cms-reviewer.agent.md");
        for (var tools : List.of(
            "search, read",
            "[read, request_agent_handoff, search]",
            "'read, search, request_agent_handoff'"
        )) {
            Files.writeString(file, "---\ntools: " + tools + "\n---");
            assertThat(KitTracker.inspect(root)).as(tools).anyMatch(KitTracker.Item::valid);
        }
        for (var tools : List.of(
            "[search]",
            "read, request_agent_handoff",
            "read, search, execute",
            "[read, search, null]"
        )) {
            Files.writeString(file, "---\ntools: " + tools + "\n---");
            assertThat(KitTracker.inspect(root)).as(tools).noneMatch(KitTracker.Item::valid);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = { "npm --prefix web run lint", "./mvnw -B checkstyle:check", "ruff check api-python" })
    void acceptsPrefixedTestsAndContinuedCommandsWithEachLinter(String lint, @TempDir Path root) throws Exception {
        var file = Files.createDirectories(root.resolve(".github/workflows")).resolve("ci.yml");
        String script = """
        jobs:
          ci:
            steps:
              - run: |
                  npm --prefix web \\
                    test
                  %s
                  xmllint --noout \\
                    --schema feeds/schema/vendor-export.xsd feeds/vendor-export.xml
        """;
        Files.writeString(file, script.formatted("echo " + lint));
        assertThat(KitTracker.inspect(root)).noneMatch(KitTracker.Item::valid);
        Files.writeString(file, script.formatted(lint));
        assertThat(KitTracker.inspect(root)).anyMatch(KitTracker.Item::valid);
    }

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
