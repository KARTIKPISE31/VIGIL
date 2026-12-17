package com.vigil;

import com.vigil.Models.*;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;

/**
 * Scores a finished game from the player's choices alone. Rules:
 * SAFE = never made an unsafe choice. RECOVERED = made an unsafe choice but the last choice was safe.
 * UNSAFE = the scenario ended on an unsafe choice. NOT_HANDLED = the timer ran out (no extra loss).
 * The wallet starts at 50,000 and is reduced in play order, never below zero.
 */
@Service
public class ScoringService {
    public static final int START_WALLET = 50000;

    private final ScenarioRepository repo;

    public ScoringService(ScenarioRepository repo) {
        this.repo = repo;
    }

    public ResultsResponse analyze(ResultsRequest req) {
        if (req == null || req.answers() == null || req.answers().isEmpty())
            throw new ApiException(400, "answers must contain at least one scenario.");
        if (req.answers().size() > repo.all().size())
            throw new ApiException(400, "More answers were sent than there are scenarios.");

        Map<String, int[]> cats = new LinkedHashMap<>(); // category -> {total, safe}
        for (Scenario s : repo.all()) cats.putIfAbsent(s.category(), new int[2]);

        Set<Integer> seen = new HashSet<>();
        List<ScenarioResult> results = new ArrayList<>();
        int wallet = START_WALLET, saved = 0, safe = 0, recovered = 0, unsafe = 0, notHandled = 0;

        for (AnswerIn a : req.answers()) {
            if (a == null || a.scenarioId() == null) throw new ApiException(400, "Every answer needs a scenarioId.");
            final int sid = a.scenarioId();
            Scenario s = repo.find(sid).orElseThrow(() -> new ApiException(400, "Unknown scenario id " + sid + "."));
            if (!seen.add(sid)) throw new ApiException(400, "Scenario " + sid + " was answered more than once.");

            String w = "Scenario " + sid + ": ";
            List<StepIn> in = a.steps() == null ? List.of() : a.steps();
            boolean timedOut = Boolean.TRUE.equals(a.timedOut());
            List<StepOut> steps = new ArrayList<>();
            int expected = 1, raw = 0;
            boolean anyUnsafe = false;
            Choice last = null;

            for (StepIn st : in) {
                if (st == null || st.stage() == null || st.choiceId() == null)
                    throw new ApiException(400, w + "each step needs a stage and a choiceId.");
                if (expected == 0) throw new ApiException(400, w + "steps were sent after the scenario ended.");
                if (st.stage() != expected)
                    throw new ApiException(400, w + "expected stage " + expected + " but got " + st.stage() + ".");
                Stage stage = s.stages().get(expected - 1);
                final String cid = st.choiceId();
                Choice c = stage.choices().stream().filter(x -> x.id().equals(cid)).findFirst()
                        .orElseThrow(() -> new ApiException(400, w + "unknown choice '" + cid + "'."));
                raw += c.loss();
                if (!c.safe()) anyUnsafe = true;
                steps.add(new StepOut(expected, stage.message(), c.text(), c.outcome(), c.loss(), c.safe()));
                last = c;
                expected = c.next() == null ? 0 : c.next();
            }

            boolean ended = last != null && last.next() == null;
            if (timedOut && ended) throw new ApiException(400, w + "marked as timed out but it already ended.");
            if (!timedOut && !ended) throw new ApiException(400, w + "is not finished.");
            if (timedOut) {
                steps.add(new StepOut(expected, s.stages().get(expected - 1).message(),
                        "No answer. The time ran out.", AnswerService.TIMEOUT_TEXT, 0, false));
            }

            String status = timedOut ? "NOT_HANDLED" : !anyUnsafe ? "SAFE" : last.safe() ? "RECOVERED" : "UNSAFE";
            int deducted = Math.min(wallet, raw);
            wallet -= deducted;
            saved += maxLoss(s, 1) - raw;

            switch (status) {
                case "SAFE" -> safe++;
                case "RECOVERED" -> recovered++;
                case "UNSAFE" -> unsafe++;
                default -> notHandled++;
            }
            int[] cat = cats.get(s.category());
            cat[0]++;
            if (status.equals("SAFE")) cat[1]++;

            List<String> flags = s.redFlags() == null ? List.of() : s.redFlags().stream().map(RedFlag::phrase).toList();
            results.add(new ScenarioResult(sid, s.category(), s.channel(), s.genuine(), status, deducted, steps,
                    flags, s.explanation(), s.correctAction()));
        }

        List<CategoryStat> stats = new ArrayList<>();
        cats.forEach((name, v) -> {
            if (v[0] > 0) stats.add(new CategoryStat(name, v[0], v[1], (int) Math.round(100.0 * v[1] / v[0])));
        });
        return new ResultsResponse(results.size(), safe, recovered, unsafe, notHandled, START_WALLET - wallet,
                saved, START_WALLET, wallet, stats, results);
    }

    /** The most money a player could lose in a scenario by taking the worst path. */
    static int maxLoss(Scenario s, int stageNo) {
        int best = 0;
        for (Choice c : s.stages().get(stageNo - 1).choices()) {
            best = Math.max(best, c.loss() + (c.next() == null ? 0 : maxLoss(s, c.next())));
        }
        return best;
    }
}
