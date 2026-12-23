package training.cms;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import java.util.regex.Pattern;
import org.yaml.snakeyaml.LoaderOptions;
import org.yaml.snakeyaml.Yaml;
import org.yaml.snakeyaml.constructor.SafeConstructor;
import org.yaml.snakeyaml.error.YAMLException;

final class KitTracker {

    record Item(String path, boolean present, boolean valid) {}

    private static final Pattern HEADER = Pattern.compile("^---[ \\t]*\\n(.*?)\\n---[ \\t]*(?:\\n|$)", Pattern.DOTALL);

    static List<Item> inspect(Path repository) throws IOException {
        var root = repository.toRealPath();
        return List.of(
            check(root, ".github/copilot-instructions.md", text -> !text.isBlank()),
            check(root, ".github/instructions/java.instructions.md", KitTracker::scoped),
            check(root, ".github/instructions/typescript.instructions.md", KitTracker::scoped),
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
        String text = Files.readString(file).replace("\r\n", "\n").strip();
        try {
            return new Item(path, true, valid.test(text));
        } catch (YAMLException malformed) {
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

    private static boolean scoped(String text) {
        return header(text).get("applyTo") instanceof String pattern && !pattern.isBlank();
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
        return (
            header(text).get("tools") instanceof List<?> tools &&
            tools.size() == 2 &&
            tools.contains("read") &&
            tools.contains("search")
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
                    for (String command : script.split("\\n|&&")) {
                        String line = command.strip();
                        test |= line.matches(
                            "(?:(?:\\./)?mvnw?\\b.*\\btest|npm (?:run )?test|(?:python3? -m )?pytest)\\b.*"
                        );
                        lint |= line.matches("npm run lint\\b.*");
                        schema |= line.matches("xmllint\\b.*--schema\\s+.*\\.xsd\\b.*");
                    }
                }
            }
        }
        return test && lint && schema;
    }
}
