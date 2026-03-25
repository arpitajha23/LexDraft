using System.ComponentModel.DataAnnotations;

namespace LexDraft.Api.Models
{
    public class Document
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        public string Title { get; set; } = string.Empty;
        
        [Required]
        public string DocumentType { get; set; } = string.Empty;
        
        public string Content { get; set; } = string.Empty;
        
        public string Language { get; set; } = "en"; // en, hi
        
        public int UserId { get; set; }
        public User? User { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
