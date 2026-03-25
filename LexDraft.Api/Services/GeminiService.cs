using System.Text;
using System.Text.Json;

namespace LexDraft.Api.Services
{
    public class GeminiService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;

        public GeminiService(IConfiguration configuration, HttpClient httpClient)
        {
            _apiKey = configuration["Gemini:ApiKey"] ?? throw new InvalidOperationException("Gemini API Key missing");
            _httpClient = httpClient;
        }

        public async Task<string> GenerateDocumentAsync(string documentType, string language, string tone, Dictionary<string, string> requirements)
        {
            string promptStr = BuildPrompt(documentType, language, tone, requirements);
            
            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = promptStr }
                        }
                    }
                }
            };

            var jsonContent = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
            var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key={_apiKey}";

            var response = await _httpClient.PostAsync(url, jsonContent);
            response.EnsureSuccessStatusCode();

            var responseJson = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(responseJson);

            try
            {
                var text = doc.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();

                return text ?? string.Empty;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error parsing Gemini response: {ex.Message}");
                return string.Empty;
            }
        }

        private string BuildPrompt(string documentType, string language, string tone, Dictionary<string, string> reqs)
        {
            var prompt = $"Generate a professional {documentType} document in {language}.\nStyle: {tone}\n\n";

            foreach (var req in reqs)
            {
                prompt += $"{req.Key}: {req.Value}\n";
            }

            prompt += "\nMake it comprehensive, legally sound, and properly formatted using markdown.";
            return prompt;
        }
    }
}
