package com.vigil;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.vigil.Models.*;
import java.util.List;
import org.junit.jupiter.api.Test;

class AnswerServiceTest {
    private final AnswerService service = new AnswerService(Fixtures.repo());

    @Test
    void riskyChoiceReturnsNextStageAndHidesAnswersUntilEnd() {
        AnswerResponse r = service.answer(new AnswerRequest(2, 1, "a", false));
        assertEquals(100, r.loss());
        assertEquals(false, r.ended());
        assertEquals(2, r.nextStage().stage());
        assertEquals(null, r.explanation());
        assertEquals(null, r.redFlags());
    }

    @Test
    void endingRevealsAnalysis() {
        AnswerResponse r = service.answer(new AnswerRequest(1, 1, "b", false));
        assertEquals(true, r.ended());
        assertEquals(true, r.safe());
        assertEquals("why", r.explanation());
    }

    @Test
    void timeoutLosesNothingAndEnds() {
        AnswerResponse r = service.answer(new AnswerRequest(2, 1, null, true));
        assertEquals(0, r.loss());
        assertEquals(true, r.ended());
        assertEquals(true, r.timedOut());
    }

    @Test
    void viewsContainOnlyFirstStageWithoutOutcomes() {
        List<ScenarioView> v = service.views();
        assertEquals(5, v.size());
        assertEquals(1, v.get(1).firstStage().stage());
        assertEquals(3, v.get(1).firstStage().choices().size());
    }

    @Test
    void validatesInput() {
        assertThrows(ApiException.class, () -> service.answer(null));
        assertThrows(ApiException.class, () -> service.answer(new AnswerRequest(null, 1, "a", false)));
        assertThrows(ApiException.class, () -> service.answer(new AnswerRequest(1, 0, "a", false)));
        assertThrows(ApiException.class, () -> service.answer(new AnswerRequest(1, 1, null, false)));
        assertThrows(ApiException.class, () -> service.answer(new AnswerRequest(1, 1, "nope", false)));
        assertThrows(ApiException.class, () -> service.answer(new AnswerRequest(1, 2, "a", false)));
        assertThrows(ApiException.class, () -> service.answer(new AnswerRequest(77, 1, "a", false)));
    }
}
