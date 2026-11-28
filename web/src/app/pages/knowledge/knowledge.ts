import { EditorialCover } from '../../shared/editorial-cover';
import { TranslatePipe } from '../../shared/i18n/translate.pipe';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LanguageService } from '../../shared/i18n/language.service';
import { ARTICLES } from '../../shared/content/diamond-content';
import { ContentBlocks } from '../../shared/content/content-blocks';
import { articleTable } from '../../shared/content/knowledge-tables';
import { ContentBlock, ContentSection } from '../../shared/content/content-models';

@Component({
  selector: 'app-knowledge',
  standalone: true,
  imports: [EditorialCover, TranslatePipe, RouterLink, ContentBlocks],
  templateUrl: './knowledge.html',
  styleUrl: './knowledge.css',
})
export class Knowledge {
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  private readonly fragment = toSignal(this.route.fragment, { initialValue: this.route.snapshot.fragment });
  readonly language = inject(LanguageService);
  readonly articles = computed(() => ARTICLES[this.language.language()].map(article => ({ ...article, blocks: article.blocks.map(articleTable) })));
  // Preserve existing links such as /knowledge#article-13 from the size guide.
  readonly articleId = computed(() => this.params().get('id') ?? this.fragment());
  readonly selectedIndex = computed(() => {
    const match = /^article-(\d+)$/.exec(this.articleId() ?? '');
    return match ? Number(match[1]) - 1 : -1;
  });
  readonly selectedArticle = computed<ContentSection | undefined>(() => this.articles()[this.selectedIndex()]);
  readonly cards = computed(() => this.articles().map((article,index) => ({
    ...article, id: `article-${index + 1}`,
    cover: index === 8
      ? '/assets/diamond/knowledge-knowledge-thai-docx/image9.png'
      : `/assets/diamond/knowledge-covers/article-${String(index + 1).padStart(2, '0')}.jpg`,
    excerpt: article.blocks.filter(block => block.kind === 'text').find(block => block.text.length > 70)?.text ?? '',
  })));

  readonly articleCover = computed(() => this.cards()[this.selectedIndex()]?.cover);
  readonly readingMinutes = computed(() => {
    const text = this.selectedArticle()?.blocks.filter(b => b.kind === 'text').map(b => b.text).join(' ') ?? '';
    return Math.max(1, Math.ceil(this.language.language() === 'th' ? text.length / 700 : text.split(/\s+/).length / 200));
  });
  // Recover the section hierarchy lost during the original document import.
  // The source wording and ordering remain unchanged.
  readonly articleSections = computed(() => {
    const sections: { id: string; title: string; blocks: ContentBlock[] }[] = [];
    for (const block of this.selectedArticle()?.blocks ?? []) {
      const title = block.kind === 'heading' || (block.kind === 'text' && this.isSectionHeading(block.text)) ? block.text : '';
      if (title || !sections.length) sections.push({ id: `reading-section-${sections.length + 1}`, title, blocks: [] });
      if (!title) sections[sections.length - 1].blocks.push(block);
    }
    return sections;
  });
  readonly articleToc = computed(() => this.articleSections().filter(section => section.title));
  readonly relatedArticles = computed(() => this.cards().filter((_, i) => i !== this.selectedIndex()).slice(0, 3));

  private isSectionHeading(text: string): boolean {
    const label = text.trim();
    return label.length < 110 && (
      /^\d+\.\s+[^=]+$/.test(label) ||
      /^(How (Are|to|Valuable)|What (Colors|Does)|Why (Is|Choose)|Which Clarity|Common Misconception|Certified and Verified|Summary|Comparison:|Diamond Clarity Grades|Fancy Diamond Color Intensity|Popular Diamond Shapes|Pro Tips|What You|Steps to Measure|Ring Size Conversion|Tips for Accurate|Already Have a Ring)/.test(label) ||
      /^(เพชรแลปผลิต|เพชรแลป ใช่|จุดเด่นของ|สรุป|ความเข้าใจผิด|ยืนยันความแท้|วิธีเลือก|วิธีตรวจสอบ|ระดับความ|อุปกรณ์ที่|ขั้นตอนการ|ตารางเทียบ|เคล็ดลับ)/.test(label)
    );
  }

}
