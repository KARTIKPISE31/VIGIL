package com.vigil;

import com.vigil.Models.*;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final AnswerService answers;
    private final ScoringService scoring;

    public ApiController(AnswerService answers, ScoringService scoring) {
        this.answers = answers;
        this.scoring = scoring;
    }

    @GetMapping("/scenarios")
    public List<ScenarioView> scenarios() {
        return answers.views();
    }

    @PostMapping("/answer")
    public AnswerResponse answer(@RequestBody AnswerRequest request) {
        return answers.answer(request);
    }

    @PostMapping("/results")
    public ResultsResponse results(@RequestBody ResultsRequest request) {
        return scoring.analyze(request);
    }
}
