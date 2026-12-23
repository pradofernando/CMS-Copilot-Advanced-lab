package training.cms;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PriorAuthServiceTest {

    @Mock
    PriorAuthRepository repository;

    @InjectMocks
    PriorAuthService service;

    @Test
    void unknownIdHasADomainError() {
        when(repository.find(999L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.get(999L))
            .isInstanceOf(NotFoundException.class)
            .hasMessage("Request 999 not found");
    }
}
