package com.vigil;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vigil.Models.Scenario;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class AppConfig implements WebMvcConfigurer {

    @Bean
    public ScenarioRepository scenarioRepository(ObjectMapper mapper) throws IOException {
        try (InputStream in = new ClassPathResource("scenarios.json").getInputStream()) {
            List<Scenario> list = mapper.readValue(in, new TypeReference<List<Scenario>>() {});
            return new ScenarioRepository(list);
        }
    }

    /** Allow the Vite dev server to call the API. */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5555", "http://127.0.0.1:5555")
                .allowedMethods("GET", "POST", "OPTIONS")
                .allowedHeaders("*");
    }
}
