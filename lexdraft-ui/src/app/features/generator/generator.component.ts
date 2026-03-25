import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DocumentService } from '../../core/services/document.service';

@Component({
  selector: 'app-generator',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, TranslateModule],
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

  docTypes = [
    { id: 'RENT_AGREEMENT', label: 'Rent Agreement', icon: '🏠' },
    { id: 'OFFER_LETTER', label: 'Offer Letter', icon: '💼' },
    { id: 'NDA', label: 'NDA', icon: '🔒' },
    { id: 'SALE_AGREEMENT', label: 'Sale Agreement', icon: '💰' },
    { id: 'LEGAL_NOTICE', label: 'Legal Notice', icon: '⚠️' },
    { id: 'PARTNERSHIP', label: 'Partnership', icon: '🏥' },
    { id: 'POWER_OF_ATTORNEY', label: 'Power of Attorney', icon: '✍️' },
    { id: 'SERVICE_AGREEMENT', label: 'Service Agreement', icon: '🔧' }
  ];

  tones = [
    { id: 'PROFESSIONAL', label: 'Formal & Legal', icon: 'business' },
    { id: 'SIMPLE', label: 'Simple & Plain', icon: 'chat_bubble_outline' },
    { id: 'STRICT', label: 'Strict & Firm', icon: 'gavel' },
    { id: 'FRIENDLY', label: 'Friendly & Mutual', icon: 'favorite_border' }
  ];

  languages = [
    { id: 'English', label: 'English' },
    { id: 'Hindi', label: 'हिंदी (Hindi)' }
  ];

  constructor() {
    this.generatorForm = this.fb.group({
      documentType: ['RENT_AGREEMENT', Validators.required],
      tone: ['PROFESSIONAL', Validators.required],
      language: ['English', Validators.required],
      jurisdiction: ['IN India', Validators.required],
      requirements: ['', Validators.required]
    });
  }

  setDocumentType(id: string) {
    this.generatorForm.patchValue({ documentType: id });
  }

  setTone(id: string) {
    this.generatorForm.patchValue({ tone: id });
  }

  setLanguage(id: string) {
    this.generatorForm.patchValue({ language: id });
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
      this.isGenerating = true;
      this.documentService.download(this.savedDocumentId).subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `LexDraft_Document_${this.savedDocumentId}.docx`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          this.isGenerating = false;
        },
        error: (err: any) => {
          alert('Failed to download document.');
          this.isGenerating = false;
        }
      });
    } else {
      alert('Please save the document first before downloading.');
    }
  }
}
