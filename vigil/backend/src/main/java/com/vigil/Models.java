package com.vigil;

import java.util.List;

/** All data shapes in one place. Records keep them short and immutable. */
public final class Models {
    private Models() {}

    // ---- Scenario content as stored in scenarios.json (never sent whole to the browser) ----
    public record Choice(String id, String text, String outcome, int loss, boolean safe, Integer next) {}
    public record Stage(int stage, String context, String message, List<Choice> choices) {}
    public record RedFlag(int stage, String phrase) {}
    public record Scenario(int id, String category, String channel, boolean urgent, boolean genuine,
                           String sender, String subject, List<Stage> stages, List<RedFlag> redFlags,
                           String explanation, String correctAction) {}

    // ---- GET /api/scenarios: no outcomes, no answers, no category, only the first stage ----
    public record ChoiceView(String id, String text) {}
    public record StageView(int stage, String context, String message, List<ChoiceView> choices) {}
    public record ScenarioView(int id, String channel, boolean urgent, String sender, String subject,
                               StageView firstStage) {}

    // ---- POST /api/answer ----
    public record AnswerRequest(Integer scenarioId, Integer stage, String choiceId, Boolean timedOut) {}
    public record AnswerResponse(int scenarioId, int stage, boolean timedOut, String outcome, int loss,
                                 boolean safe, boolean ended, StageView nextStage, List<RedFlag> redFlags,
                                 String explanation, String correctAction) {}

    // ---- POST /api/results ----
    public record StepIn(Integer stage, String choiceId) {}
    public record AnswerIn(Integer scenarioId, List<StepIn> steps, Boolean timedOut) {}
    public record ResultsRequest(List<AnswerIn> answers) {}

    public record StepOut(int stage, String message, String choiceText, String outcome, int loss, boolean safe) {}
    public record ScenarioResult(int scenarioId, String category, String channel, boolean genuine, String status,
                                 int moneyLost, List<StepOut> steps, List<String> redFlags,
                                 String explanation, String correctAction) {}
    public record CategoryStat(String category, int total, int safe, int percentSafe) {}
    public record ResultsResponse(int total, int safe, int recovered, int unsafe, int notHandled,
                                  int moneyLost, int moneySaved, int walletStart, int walletEnd,
                                  List<CategoryStat> categories, List<ScenarioResult> scenarios) {}
}
