package training.cms;

class WithdrawalConflict extends RuntimeException {

    WithdrawalConflict(long id) {
        super("Request " + id + " cannot be withdrawn");
    }
}
