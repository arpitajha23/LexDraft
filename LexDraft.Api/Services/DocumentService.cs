using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using LexDraft.Api.Data;
using LexDraft.Api.DTOs;
using ModelDocument = LexDraft.Api.Models.Document;
using Microsoft.EntityFrameworkCore;

namespace LexDraft.Api.Services
{
    public class DocumentService
    {
        private readonly AppDbContext _context;

        public DocumentService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ModelDocument?> GetDocumentAsync(int id, int userId)
        {
            return await _context.Documents.FirstOrDefaultAsync(d => d.Id == id && d.UserId == userId);
        }

        public async Task<List<ModelDocument>> GetUserDocumentsAsync(int userId)
        {
            return await _context.Documents
                .Where(d => d.UserId == userId)
                .OrderByDescending(d => d.CreatedAt)
                .ToListAsync();
        }

        public async Task<ModelDocument> SaveDocumentAsync(int userId, DocumentResponseDto dto)
        {
            var doc = new ModelDocument
            {
                Title = dto.Title,
                DocumentType = dto.DocumentType,
                Content = dto.Content,
                Language = dto.Language,
                UserId = userId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Documents.Add(doc);
            await _context.SaveChangesAsync();
            return doc;
        }

        public async Task<ModelDocument?> UpdateDocumentAsync(int id, int userId, string newContent)
        {
            var doc = await GetDocumentAsync(id, userId);
            if (doc == null) return null;

            doc.Content = newContent;
            doc.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return doc;
        }

        public byte[] GenerateDocx(ModelDocument document)
        {
            using var stream = new MemoryStream();
            using (var wordDocument = WordprocessingDocument.Create(stream, WordprocessingDocumentType.Document, true))
            {
                MainDocumentPart mainPart = wordDocument.AddMainDocumentPart();
                mainPart.Document = new DocumentFormat.OpenXml.Wordprocessing.Document();
                Body body = mainPart.Document.AppendChild(new Body());

                // Split content by newlines and add paragraphs
                string[] lines = document.Content.Split(new[] { "\r\n", "\r", "\n" }, StringSplitOptions.None);
                
                foreach (var line in lines)
                {
                    Paragraph para = body.AppendChild(new Paragraph());
                    Run run = para.AppendChild(new Run());
                    run.AppendChild(new Text(line));
                }
                
                mainPart.Document.Save();
            }

            return stream.ToArray();
        }
    }
}
