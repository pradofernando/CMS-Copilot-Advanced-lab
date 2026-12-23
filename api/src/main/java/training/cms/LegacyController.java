package training.cms;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
class LegacyController {

    private final PriorAuthRepository repository;

    LegacyController(PriorAuthRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/priorAuth/{id}")
    PriorAuthRequest lookup(@PathVariable long id) {
        PriorAuthRequest request = repository.find(id).orElse(null);
        if (request != null) {
            System.out.println("Loaded member: " + request.memberName());
        }
        return request;
    }

    @GetMapping("/prior-auth/{id}")
    PriorAuthRequest detail(@PathVariable long id) {
        return repository.find(id).orElseThrow(() -> new RuntimeException("Request not found"));
    }
}
