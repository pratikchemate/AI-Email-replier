package com.email.writer;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;

    @Value("${gemini_api_url}")
    private String gemini_url;

    @Value("${gemini_api_key}")
    private String gemini_key;

    public EmailGeneratorService(WebClient.Builder webClient) {

        this.webClient = webClient.build();
    }

    public String generateReply(EmailRequest emailRequest){
        String prompt = buildPrompt(emailRequest);

        //req
        Map<String,Object> requestBody= Map.of(
                "contents", new Object[]{
                Map.of("parts", new Object[]{
                        Map.of("text",prompt)
                })
                }
        );
    String response = webClient.post()
            .uri(gemini_url+gemini_key)
            .header("Content-Type", "application/json")
            .bodyValue(requestBody)
            .retrieve()
            .bodyToMono(String.class)
            .block();
    
    //response
        return extractResponseContent(response);
    }

    private String extractResponseContent(String response) {
        try {
            ObjectMapper mapper =  new ObjectMapper();
            JsonNode root = mapper.readTree(response);
            return root.path("candidates").get(0)
                    .path("content").path("parts")
                    .get(0).path("text").asText();
        }
        catch (Exception e){
            return "Error processing request: " + e.getMessage();
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Generate a professional email reply for the following email. Please don't generate a subject line ");

        if(emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()){
            prompt.append("Use a ").append(emailRequest.getTone()).append(" tone.");
        }
        prompt.append("\nOriginal email:\n").append(emailRequest.getEmailContent());
    return prompt.toString();
    }
}
