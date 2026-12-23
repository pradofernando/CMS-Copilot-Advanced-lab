package training.cms;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import training.cms.PriorAuthRequest.StatusEvent;

@RestController
class PriorAuthController {

    private final PriorAuthService service;

    PriorAuthController(PriorAuthService service) {
        this.service = service;
    }

    @GetMapping("/api/prior-auths")
    List<PriorAuthRequest> list() {
        return service.list();
    }

    @GetMapping({ "/api/prior-auths/{id}", "/pa/{id}" })
    PriorAuthRequest get(@PathVariable long id) {
        return service.get(id);
    }

    @GetMapping("/api/prior-auths/{id}/history")
    List<StatusEvent> history(@PathVariable long id) {
        return service.get(id).history();
    }

    @PostMapping("/api/prior-auths/{id}/withdraw")
    PriorAuthRequest withdraw(@PathVariable long id) {
        return service.withdraw(id);
    }
}
