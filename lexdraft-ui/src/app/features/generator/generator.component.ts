import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DocumentService } from '../../core/services/document.service';

@Component({
  selector: 'app-generator',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './generator.component.html',
  styleUrls: ['./generator.component.css']
})
export class GeneratorComponent {
  generatorForm: FormGroup;
  private fb = inject(FormBuilder);
  private documentService = inject(DocumentService);

  isGenerating = false;
  generatedContent = '';
  savedDocumentId: number | null = null;
  errorMessage = '';

  constructor() {
    this.generatorForm = this.fb.group({
      documentType: ['RENT_AGREEMENT', Validators.required],
      tone: ['PROFESSIONAL', Validators.required],
      language: ['english', Validators.required],
      requirements: ['', Validators.required]
    });
  }

  onGenerate() {
    if (this.generatorForm.invalid) return;

    this.isGenerating = true;
    this.errorMessage = '';
    this.generatedContent = '';
    this.savedDocumentId = null;

    const formVal = this.generatorForm.value;
    const requirementsObj = { "Additional Details": formVal.requirements };

    const payload = {
      documentType: formVal.documentType,
      language: formVal.language,
      tone: formVal.tone,
      requirements: requirementsObj
    };

    this.documentService.generate(payload).subscribe({
      next: (res: any) => {
        this.generatedContent = res.content;
        this.isGenerating = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to generate document. ' + (err.error || '');
        this.isGenerating = false;
      }
    });
  }

  onSave() {
    if (!this.generatedContent) return;

    this.isGenerating = true;
    const doc = {
      title: `Generated ${this.generatorForm.value.documentType}`,
      documentType: this.generatorForm.value.documentType,
      content: this.generatedContent,
      language: this.generatorForm.value.language
    };

    this.documentService.save(doc as any).subscribe({
      next: (res: any) => {
        if (res.id) {
          this.savedDocumentId = res.id;
        }
        this.isGenerating = false;
        alert('Document saved successfully!');
      },
      error: (err: any) => {
        alert('Failed to save document');
        this.isGenerating = false;
      }
    });
  }

  onDownload() {
    if (this.savedDocumentId) {
      this.documentService.download(this.savedDocumentId);
    } else {
      alert('Please save the document first before downloading.');
    }
  }
}
