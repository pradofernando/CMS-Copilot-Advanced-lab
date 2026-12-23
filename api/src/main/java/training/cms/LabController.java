package training.cms;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.logging.Logger;
import javax.xml.parsers.ParserConfigurationException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.xml.sax.SAXException;

@RestController
class LabController {

    private static final Logger LOG = Logger.getLogger(LabController.class.getName());

    @GetMapping("/api/lab/info")
    Map<String, String> info() {
        return Map.of("track", "java");
    }

    @GetMapping("/api/lab/kit")
    List<KitTracker.Item> kit() throws IOException {
        return KitTracker.inspect(Path.of(".."));
    }

    @GetMapping("/api/feed/summary")
    FeedSummary feed() throws IOException, SAXException, ParserConfigurationException {
        LOG.info("Reading vendor export");
        return FeedSummary.read(Path.of("..", "feeds"));
    }
}
