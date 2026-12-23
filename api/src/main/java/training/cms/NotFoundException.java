package training.cms;

class NotFoundException extends RuntimeException {

    NotFoundException(long id) {
        super("Request " + id + " not found");
    }
}
