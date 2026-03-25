using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LexDraft.Api.DTOs;
using LexDraft.Api.Services;

namespace LexDraft.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    //[Authorize]
    public class DocumentController : ControllerBase
    {
        private readonly DocumentService _documentService;
        private readonly GeminiService _geminiService;

        public DocumentController(DocumentService documentService, GeminiService geminiService)
        {
            _documentService = documentService;
            _geminiService = geminiService;
        }

        private int GetUserId()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdString, out var userId) ? userId : 0;
        }

        [HttpPost("generate")]
        public async Task<IActionResult> GenerateDocument(GenerateDocumentRequestDto dto)
        {
            var content = await _geminiService.GenerateDocumentAsync(
                dto.DocumentType, dto.Language, dto.Tone, dto.Requirements);

            return Ok(new { Content = content });
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveDocument(DocumentResponseDto dto)
        {
            int userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var doc = await _documentService.SaveDocumentAsync(userId, dto);
            return Ok(doc);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyDocuments()
        {
            int userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var docs = await _documentService.GetUserDocumentsAsync(userId);
            return Ok(docs);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetDocument(int id)
        {
            int userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var doc = await _documentService.GetDocumentAsync(id, userId);
            if (doc == null) return NotFound();

            return Ok(doc);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDocument(int id, [FromBody] string content)
        {
            int userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var doc = await _documentService.UpdateDocumentAsync(id, userId, content);
            if (doc == null) return BadRequest("Unable to update document");

            return Ok(doc);
        }

        [HttpGet("{id}/download")]
        public async Task<IActionResult> DownloadDocx(int id)
        {
            int userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var doc = await _documentService.GetDocumentAsync(id, userId);
            if (doc == null) return NotFound();

            var bytes = _documentService.GenerateDocx(doc);
            return File(bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", $"{doc.Title}.docx");
        }
    }
}
