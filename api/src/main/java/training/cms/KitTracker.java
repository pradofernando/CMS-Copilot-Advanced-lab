package training.cms;

import java.io.IOException;
import java.nio.charset.CharacterCodingException;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Predicate;
import java.util.regex.Pattern;
import org.springframework.util.AntPathMatcher;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.constructor.SafeConstructor;
import org.yaml.snakeyaml.error.YAMLException;

final class KitTracker {

    record Item(String path, boolean present, boolean valid) {}

    private static final Pattern HEADER = Pattern.compile("^---[ \\t]*\\n(.*?)\\n---[ \\t]*(?:\\n|$)", Pattern.DOTALL);
    private static final Set<String> SKIP = Set.of(".git", "node_modules", ".venv", "target", "dist");
    private static final Set<String> REVIEW_TOOLS = Set.of("read", "search", "request_agent_handoff");

    static List<Item> inspect(Path repository) throws IOException {
        var root = repository.toRealPath();
        var files = repositoryFiles(root);
        return List.of(
            check(root, ".github/copilot-instructions.md", text -> !text.isBlank()),
            check(root, ".github/instructions/java.instructions.md", text -> scoped(text, files)),
            check(root, ".github/instructions/typescript.instructions.md", text -> scoped(text, files)),
            check(root, ".github/skills/add-endpoint/SKILL.md", KitTracker::skill),
            check(root, ".github/agents/cms-reviewer.agent.md", KitTracker::reviewer),
            check(root, ".github/agents/test-writer.agent.md", text -> !text.isBlank()),
            check(root, ".github/workflows/ci.yml", KitTracker::workflow)
        );
    }

    private static Item check(Path root, String path, Predicate<String> valid) throws IOException {
        var file = root.resolve(path);
        if (!Files.isRegularFile(file) || !file.toRealPath().equals(file)) {
            return new Item(path, false, false);
        }
        try {
            String text = Files.readString(file).replace("\r\n", "\n");
            if (text.startsWith("\uFEFF")) {
                text = text.substring(1);
            }
            return new Item(path, true, valid.test(text.strip()));
        } catch (CharacterCodingException | YAMLException malformed) {
            return new Item(path, true, false);
        }
    }

    private static Map<?, ?> parse(String source) {
        Object parsed = new Yaml(new SafeConstructor(new LoaderOptions())).load(source);
        return parsed instanceof Map<?, ?> mapping ? mapping : Map.of();
    }

    private static Map<?, ?> header(String text) {
        var match = HEADER.matcher(text);
        return match.find() ? parse(match.group(1)) : Map.of();
    }

    // Match against relative names only. Never open a path supplied by frontmatter.
    private static List<String> repositoryFiles(Path root) throws IOException {
        var files = new ArrayList<String>();
        Files.walkFileTree(
            root,
            new SimpleFileVisitor<>() {
                @Override
                public FileVisitResult preVisitDirectory(Path dir, BasicFileAttributes attrs) {
                    return !dir.equals(root) && SKIP.contains(dir.getFileName().toString())
                        ? FileVisitResult.SKIP_SUBTREE
                        : FileVisitResult.CONTINUE;
                }

                @Override
                public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) {
                    if (attrs.isRegularFile() && !SKIP.contains(file.getFileName().toString())) {
                        files.add(root.relativize(file).toString().replace('\\', '/'));
                    }
                    return FileVisitResult.CONTINUE;
                }
            }
        );
        return files;
    }

    private static boolean scoped(String text, List<String> files) {
        if (!(header(text).get("applyTo") instanceof String value)) {
            return false;
        }
        var matcher = new AntPathMatcher();
        for (String part : value.split(",")) {
            String pattern = part.strip().replace('\\', '/').replaceFirst("^\\./", "");
            if (
                !pattern.isEmpty() &&
                !pattern.contains("{") &&
                files.stream().anyMatch(file -> matcher.match(pattern, file))
            ) {
                return true;
            }
        }
        return false;
    }

    private static boolean skill(String text) {
        var fields = header(text);
        return (
            "add-endpoint".equals(fields.get("name")) &&
            fields.get("description") instanceof String description &&
            !description.isBlank()
        );
    }

    private static boolean reviewer(String text) {
        Object value = header(text).get("tools");
        if (value instanceof String csv) {
            value = Arrays.stream(csv.split(",", -1)).map(String::strip).toList();
        }
        return (
            value instanceof List<?> tools &&
            tools.contains("read") &&
            tools.contains("search") &&
            tools.stream().allMatch(tool -> tool instanceof String name && REVIEW_TOOLS.contains(name))
        );
    }

    private static boolean workflow(String text) {
        if (!(parse(text).get("jobs") instanceof Map<?, ?> jobs)) {
            return false;
        }
        boolean test = false;
        boolean lint = false;
        boolean schema = false;
        for (Object job : jobs.values()) {
            if (!(job instanceof Map<?, ?> config) || !(config.get("steps") instanceof List<?> steps)) {
                continue;
            }
            for (Object step : steps) {
                if (step instanceof Map<?, ?> task && task.get("run") instanceof String script) {
                    String joined = script.replaceAll("\\\\[ \\t]*\\r?\\n", " ").replaceAll("(?m)(?:^|[ \\t])#.*$", "");
                    for (String command : joined.split("\\n|&&|;")) {
                        String line = command
                            .strip()
                            .replaceAll("\\s+", " ")
                            .replaceFirst("^npm --prefix(?:=| )\\S+ ", "npm ")
                            .replaceFirst("^python3? -m ", "");
                        boolean maven = line.matches("(?:\\.[/\\\\])?mvnw?(?:\\.cmd)? .*");
                        var words = Arrays.asList(line.split(" "));
                        test |=
                            line.matches("(?:npm (?:run )?test|pytest)(?: .*)?") || (maven && words.contains("test"));
                        lint |=
                            line.matches("(?:npm run lint|ruff check|checkstyle:check)(?: .*)?") ||
                            (maven && words.contains("checkstyle:check"));
                        schema |= line.matches("xmllint\\b.*--schema\\s+.*\\.xsd\\b.*");
                    }
                }
            }
        }
        return test && lint && schema;
    }
}
