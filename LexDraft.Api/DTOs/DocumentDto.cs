namespace LexDraft.Api.DTOs
{
    public class GenerateDocumentRequestDto
    {
        public string DocumentType { get; set; } = string.Empty;
        public string Language { get; set; } = "en";
        public string Tone { get; set; } = "Professional";
        public Dictionary<string, string> Requirements { get; set; } = new();
    }

    public class DocumentResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string DocumentType { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string Language { get; set; } = "en";
        public DateTime CreatedAt { get; set; }
    }
}
