package training.cms;

import java.io.IOException;
import java.io.StringReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.ParserConfigurationException;
import javax.xml.validation.Schema;
import javax.xml.validation.SchemaFactory;
import org.w3c.dom.Element;
import org.xml.sax.InputSource;
import org.xml.sax.SAXException;
import org.xml.sax.SAXParseException;
import org.xml.sax.helpers.DefaultHandler;

record FeedSummary(String xml, List<Map<String, String>> records, boolean valid, Problem error) {
    record Problem(int line, String message) {}

    static Schema schema(Path directory) throws SAXException {
        var factory = SchemaFactory.newInstance(XMLConstants.W3C_XML_SCHEMA_NS_URI);
        factory.setProperty(XMLConstants.ACCESS_EXTERNAL_DTD, "");
        factory.setProperty(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");
        return factory.newSchema(directory.resolve("schema/vendor-export.xsd").toFile());
    }

    static FeedSummary read(Path directory) throws IOException, SAXException, ParserConfigurationException {
        String xml = Files.readString(directory.resolve("vendor-export.xml"));
        var factory = DocumentBuilderFactory.newInstance();
        factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");
        factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");
        factory.setSchema(schema(directory));
        var parser = factory.newDocumentBuilder();
        var errors = new FirstError();
        parser.setErrorHandler(errors);
        List<Map<String, String>> records = new ArrayList<>();
        try {
            var doc = parser.parse(new InputSource(new StringReader(xml)));
            var entries = doc.getElementsByTagName("authorization");
            for (int i = 0; i < entries.getLength(); i++) {
                Map<String, String> fields = new LinkedHashMap<>();
                var children = entries.item(i).getChildNodes();
                for (int j = 0; j < children.getLength(); j++) {
                    if (children.item(j) instanceof Element field) {
                        fields.put(field.getTagName(), field.getTextContent());
                    }
                }
                records.add(fields);
            }
        } catch (SAXParseException malformed) {
            errors.error(malformed);
        }
        return new FeedSummary(xml, records, errors.first == null, errors.first);
    }

    // Keep the records visible when a well-formed document fails the schema.
    private static class FirstError extends DefaultHandler {

        private Problem first;

        @Override
        public void error(SAXParseException ex) {
            if (first == null) {
                first = new Problem(ex.getLineNumber(), ex.getMessage());
            }
        }
    }
}
