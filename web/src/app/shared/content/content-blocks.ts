import { Component, input } from '@angular/core';
import { ContentBlock } from './content-models';

@Component({
  selector: 'app-content-blocks',
  standalone: true,
  template: `
    @for (block of blocks(); track $index) {
      @switch (block.kind) {
        @case ('heading') { <h2 class="source-subheading">{{ block.text }}</h2> }
        @case ('text') { <p>{{ block.text }}</p> }
        @case ('image') { <img [src]="block.src" [alt]="imageAlt()" loading="lazy" class="source-figure"> }
        @case ('table') {
          <div class="brand-table-scroll"><table class="brand-table">
            <caption class="visually-hidden">{{ imageAlt() }}</caption>
            <thead><tr>@for (cell of block.rows[0]; track $index) { <th scope="col">{{ cell }}</th> }</tr></thead>
            <tbody>@for (row of block.rows.slice(1); track $index) {
              <tr>@for (cell of row; track $index) { @if ($first) { <th scope="row">{{ cell }}</th> } @else { <td>{{ cell }}</td> } }</tr>
            }</tbody>
          </table></div>
        }
      }
    }
  `,
})
export class ContentBlocks {
  readonly blocks = input.required<ContentBlock[]>();
  readonly imageAlt = input('YANIGA DIAMOND');
}
