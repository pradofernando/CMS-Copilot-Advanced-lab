package training.cms;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class PriorAuthService {

    private static final Logger log = LoggerFactory.getLogger(PriorAuthService.class);
    private final PriorAuthRepository repository;

    PriorAuthService(PriorAuthRepository repository) {
        this.repository = repository;
    }

    List<PriorAuthRequest> list() {
        var requests = repository.findAll();
        log.info("Loaded {} requests", requests.size());
        return requests;
    }

    PriorAuthRequest get(long id) {
        return repository.find(id).orElseThrow(() -> new NotFoundException(id));
    }

    @Transactional
    public PriorAuthRequest withdraw(long id) {
        boolean updated = repository.withdrawIfOpen(id);
        PriorAuthRequest request = get(id);
        if (!updated) {
            throw new WithdrawalConflict(id);
        }
        log.info("Withdrew a prior authorization request");
        return request;
    }
}
