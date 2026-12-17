package com.vigil;

import com.vigil.Models.*;
import java.util.List;

/** Small in-code scenarios so tests do not depend on the real content. */
final class Fixtures {
    private Fixtures() {}

    static Choice c(String id, boolean safe, int loss, Integer next) {
        return new Choice(id, "Choice " + id, "Outcome " + id, loss, safe, next);
    }

    static Stage st(int n, Choice... cs) {
        return new Stage(n, "ctx", "message " + n + " red flag here", List.of(cs));
    }

    static Scenario sc(int id, String cat, boolean genuine, Stage... stages) {
        return new Scenario(id, cat, "SMS", false, genuine, "sender", null, List.of(stages),
                genuine ? List.of() : List.of(new RedFlag(1, "red flag")), "why", "do this");
    }

    static ScenarioRepository repo() {
        return new ScenarioRepository(List.of(
                sc(1, "UPI", false, st(1, c("a", false, 1000, null), c("b", true, 0, null), c("c", true, 0, null))),
                sc(2, "OTP", false,
                        st(1, c("a", false, 100, 2), c("b", true, 0, null), c("c", true, 0, null)),
                        st(2, c("a", false, 200, null), c("b", true, 0, null), c("c", false, 300, null))),
                sc(3, "Genuine", true, st(1, c("a", true, 0, null), c("b", false, 0, null), c("c", false, 0, null))),
                sc(4, "Job", false, st(1, c("a", false, 40000, null), c("b", true, 0, null), c("c", true, 0, null))),
                sc(5, "Phishing", false, st(1, c("a", false, 40000, null), c("b", true, 0, null), c("c", true, 0, null)))));
    }
}
