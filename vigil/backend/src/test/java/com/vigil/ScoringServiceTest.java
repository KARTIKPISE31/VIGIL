package com.vigil;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.vigil.Models.*;
import java.util.List;
import org.junit.jupiter.api.Test;

class ScoringServiceTest {
    private final ScoringService scoring = new ScoringService(Fixtures.repo());

    private static AnswerIn ans(int id, boolean timedOut, StepIn... steps) {
        return new AnswerIn(id, List.of(steps), timedOut);
    }

    private static StepIn s(int stage, String choice) {
        return new StepIn(stage, choice);
    }

    private ResultsResponse run(AnswerIn... a) {
        return scoring.analyze(new ResultsRequest(List.of(a)));
    }

    @Test
    void safeScenarioIsSafeAndSavesMoney() {
        ResultsResponse r = run(ans(1, false, s(1, "b")));
        assertEquals("SAFE", r.scenarios().get(0).status());
        assertEquals(1, r.safe());
        assertEquals(0, r.moneyLost());
        assertEquals(1000, r.moneySaved());
        assertEquals(50000, r.walletEnd());
    }

    @Test
    void escapingLaterIsRecoveredNotSafe() {
        ResultsResponse r = run(ans(2, false, s(1, "a"), s(2, "b")));
        assertEquals("RECOVERED", r.scenarios().get(0).status());
        assertEquals(0, r.safe());
        assertEquals(1, r.recovered());
        assertEquals(100, r.moneyLost());
    }

    @Test
    void fallingForEveryStageIsUnsafe() {
        ResultsResponse r = run(ans(2, false, s(1, "a"), s(2, "a")));
        assertEquals("UNSAFE", r.scenarios().get(0).status());
        assertEquals(300, r.moneyLost());
        assertEquals(100, r.moneySaved()); // worst path is 100 + 300
    }

    @Test
    void timeoutIsNotHandledWithNoExtraLoss() {
        ResultsResponse r = run(ans(1, true));
        assertEquals("NOT_HANDLED", r.scenarios().get(0).status());
        assertEquals(1, r.notHandled());
        assertEquals(0, r.moneyLost());
        ResultsResponse r2 = run(ans(2, true, s(1, "a")));
        assertEquals("NOT_HANDLED", r2.scenarios().get(0).status());
        assertEquals(100, r2.moneyLost());
    }

    @Test
    void genuineMessage() {
        assertEquals("SAFE", run(ans(3, false, s(1, "a"))).scenarios().get(0).status());
        ResultsResponse wrong = run(ans(3, false, s(1, "b")));
        assertEquals("UNSAFE", wrong.scenarios().get(0).status());
        assertEquals(0, wrong.moneyLost());
    }

    @Test
    void walletNeverGoesBelowZero() {
        ResultsResponse r = run(ans(4, false, s(1, "a")), ans(5, false, s(1, "a")));
        assertEquals(0, r.walletEnd());
        assertEquals(50000, r.moneyLost());
        assertEquals(40000, r.scenarios().get(0).moneyLost());
        assertEquals(10000, r.scenarios().get(1).moneyLost());
    }

    @Test
    void categoryPercentagesCountOnlySafe() {
        ResultsResponse r = run(ans(1, false, s(1, "b")), ans(2, false, s(1, "a"), s(2, "b")), ans(3, false, s(1, "b")));
        CategoryStat upi = r.categories().stream().filter(x -> x.category().equals("UPI")).findFirst().get();
        CategoryStat otp = r.categories().stream().filter(x -> x.category().equals("OTP")).findFirst().get();
        assertEquals(100, upi.percentSafe());
        assertEquals(0, otp.percentSafe());
        assertEquals(3, r.categories().size());
    }

    @Test
    void rejectsInvalidInput() {
        assertThrows(ApiException.class, () -> scoring.analyze(null));
        assertThrows(ApiException.class, () -> scoring.analyze(new ResultsRequest(List.of())));
        assertThrows(ApiException.class, () -> run(ans(99, false, s(1, "a"))));
        assertThrows(ApiException.class, () -> run(ans(1, false, s(1, "zzz"))));
        assertThrows(ApiException.class, () -> run(ans(2, false, s(2, "a"))));           // wrong first stage
        assertThrows(ApiException.class, () -> run(ans(2, false, s(1, "a"))));           // unfinished
        assertThrows(ApiException.class, () -> run(ans(1, false, s(1, "b"), s(2, "a")))); // steps after end
        assertThrows(ApiException.class, () -> run(ans(1, true, s(1, "b"))));            // timed out but ended
        assertThrows(ApiException.class, () -> run(ans(1, false, s(1, "b")), ans(1, false, s(1, "b")))); // duplicate
    }
}
