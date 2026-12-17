package com.vigil;

import com.vigil.Models.*;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AnswerService {
    static final String TIMEOUT_TEXT = "Time ran out, so you did not act. Nothing more was lost, but this counts as not handled. "
            + "Scammers rely on you freezing. When you feel rushed, stop and verify.";

    private final ScenarioRepository repo;

    public AnswerService(ScenarioRepository repo) {
        this.repo = repo;
    }

    /** Scenario content with no outcomes, no category and only the first stage. */
    public List<ScenarioView> views() {
        return repo.all().stream()
                .map(s -> new ScenarioView(s.id(), s.channel(), s.urgent(), s.sender(), s.subject(),
                        toView(s.stages().get(0))))
                .toList();
    }

    public AnswerResponse answer(AnswerRequest req) {
        if (req == null) throw new ApiException(400, "Request body is required.");
        if (req.scenarioId() == null) throw new ApiException(400, "scenarioId is required.");
        if (req.stage() == null || req.stage() < 1) throw new ApiException(400, "stage must be 1 or higher.");
        Scenario s = repo.find(req.scenarioId())
                .orElseThrow(() -> new ApiException(404, "Scenario " + req.scenarioId() + " does not exist."));
        if (req.stage() > s.stages().size())
            throw new ApiException(400, "Scenario " + s.id() + " has no stage " + req.stage() + ".");
        Stage stage = s.stages().get(req.stage() - 1);

        if (Boolean.TRUE.equals(req.timedOut())) {
            return new AnswerResponse(s.id(), stage.stage(), true, TIMEOUT_TEXT, 0, false, true, null,
                    s.redFlags(), s.explanation(), s.correctAction());
        }
        if (req.choiceId() == null || req.choiceId().isBlank())
            throw new ApiException(400, "choiceId is required unless timedOut is true.");
        Choice c = stage.choices().stream().filter(x -> x.id().equals(req.choiceId())).findFirst()
                .orElseThrow(() -> new ApiException(400,
                        "Choice '" + req.choiceId() + "' does not exist in scenario " + s.id() + ", stage " + stage.stage() + "."));

        boolean ended = c.next() == null;
        StageView next = ended ? null : toView(s.stages().get(c.next() - 1));
        return new AnswerResponse(s.id(), stage.stage(), false, c.outcome(), c.loss(), c.safe(), ended, next,
                ended ? s.redFlags() : null, ended ? s.explanation() : null, ended ? s.correctAction() : null);
    }

    private static StageView toView(Stage st) {
        return new StageView(st.stage(), st.context(), st.message(),
                st.choices().stream().map(c -> new ChoiceView(c.id(), c.text())).toList());
    }
}
