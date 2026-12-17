package com.vigil;

import com.vigil.Models.Choice;
import com.vigil.Models.RedFlag;
import com.vigil.Models.Scenario;
import com.vigil.Models.Stage;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Holds the scenarios in memory and refuses to start if the data is inconsistent. */
public class ScenarioRepository {
    private final List<Scenario> all;
    private final Map<Integer, Scenario> byId = new LinkedHashMap<>();

    public ScenarioRepository(List<Scenario> scenarios) {
        for (Scenario s : scenarios) {
            validate(s);
            if (byId.put(s.id(), s) != null) {
                throw new IllegalStateException("Duplicate scenario id " + s.id());
            }
        }
        this.all = List.copyOf(scenarios);
    }

    public List<Scenario> all() {
        return all;
    }

    public Optional<Scenario> find(int id) {
        return Optional.ofNullable(byId.get(id));
    }

    private static void validate(Scenario s) {
        String w = "Scenario " + s.id() + ": ";
        if (s.stages() == null || s.stages().isEmpty()) throw new IllegalStateException(w + "no stages");
        int n = s.stages().size();
        for (int i = 0; i < n; i++) {
            Stage st = s.stages().get(i);
            if (st.stage() != i + 1) throw new IllegalStateException(w + "stages must be numbered 1..n in order");
            if (st.choices() == null || st.choices().size() < 3 || st.choices().size() > 4)
                throw new IllegalStateException(w + "stage " + st.stage() + " needs 3 or 4 choices");
            for (Choice c : st.choices()) {
                if (c.loss() < 0) throw new IllegalStateException(w + "negative loss");
                if (c.safe() && (c.loss() != 0 || c.next() != null))
                    throw new IllegalStateException(w + "safe choice " + c.id() + " cannot lose money or continue");
                if (c.next() != null && (c.next() <= st.stage() || c.next() > n))
                    throw new IllegalStateException(w + "choice " + c.id() + " points to a bad stage");
                if (c.next() != null && c.safe())
                    throw new IllegalStateException(w + "a safe choice cannot lead to another stage");
            }
        }
        if (s.redFlags() != null) {
            for (RedFlag f : s.redFlags()) {
                if (f.stage() < 1 || f.stage() > n || !s.stages().get(f.stage() - 1).message().contains(f.phrase()))
                    throw new IllegalStateException(w + "red flag not found in its message: " + f.phrase());
            }
        }
    }
}
