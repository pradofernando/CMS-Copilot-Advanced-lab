package training.cms;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
class ApiErrors {

    record ApiError(String code, String message) {}

    @ExceptionHandler(NotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    ApiError notFound(NotFoundException error) {
        return new ApiError("NOT_FOUND", error.getMessage());
    }

    @ExceptionHandler(WithdrawalConflict.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    ApiError conflict(WithdrawalConflict error) {
        return new ApiError("CONFLICT", error.getMessage());
    }
}
