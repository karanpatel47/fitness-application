package com.fitness.aiservice.service;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service

public class GeminiService {
    private final WebClient webClient = WebClient.builder().build();
    @Value("${gemini.Api.Url}")
    private String geminiApiUrl;

    @Value("${gemini.Api.Key}")
    private String GeminiApiKey;


    public String getRecommendations(String details){
        Map<String,Object> requestBody = Map.of(
                "contents" ,new Object[]{
                        Map.of(
                                "parts",new Object[]{
                                        Map.of(
                                                "text", details
                                        )
                                }
                        )
                }
        );

        String response = webClient.post()
                .uri(geminiApiUrl)
                .header("Content-Type","application/json")
                .header("X-goog-api-key",GeminiApiKey)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        return response;
    }
}
