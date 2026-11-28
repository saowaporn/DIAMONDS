import { Component, computed, input } from '@angular/core';
import { HintButton } from './hint-button/hint-button';
import { TranslatePipe } from './i18n/translate.pipe';
import { DIAMOND_CERTIFICATE_GUIDE, DIAMOND_CLARITY_GUIDE, DIAMOND_COLOR_GUIDE, DIAMOND_CUT_GUIDE, DIAMOND_FLUORESCENCE_GUIDE, DIAMOND_POLISH_GUIDE, DIAMOND_SHAPE_GUIDE, DIAMOND_SYMMETRY_GUIDE, GuideEntry } from './diamond-scales';

interface Guide { title:string; image?:string; entries?:GuideEntry[]; text?:string; diagram?:boolean; source?:string; secondarySource?:string; }
const TRADE_SOURCE='https://help.rapaport.com/en/articles/5469769-rapaport-trade-formerly-rapnet-diamond-fields-values';
function inclusionGuide(title:string,prefix:string,text:string):Guide {
  return {title,text,source:TRADE_SOURCE,secondarySource:'https://www.ananthamgems.com/grading.html',entries:[
    {key:'0',label:prefix+'0',description:'Negligible inclusions in this area. Read alongside the overall clarity grade.'},
    {key:'1',label:prefix+'1',description:'Small inclusions in this area.'},
    {key:'2',label:prefix+'2',description:'Medium inclusions in this area.'},
    {key:'3',label:prefix+'3',description:'Large inclusions in this area.'},
    {key:'nv',label:'NV',description:'None Visible: inclusions are not visible under the inspection conditions.'},
  ]};
}
const GUIDES:Record<string,Guide>={
  bit:inclusionGuide('Black inclusions in the table','BT','BIT describes dark inclusions viewed through the table, the large flat facet at the centre of the diamond. BT0 refers to this area only. Read alongside the clarity grade, inclusion plot and video.'),
  bc:inclusionGuide('Black inclusions in the crown','BC','BC describes dark inclusions in the crown, the upper sloping facets around the table. BC0 refers to this area only, rather than the whole diamond.'),
  wt:inclusionGuide('White inclusions in the table','WT','WT describes white or light inclusions viewed through the table, the large flat facet at the centre of the diamond. Their effect depends on size, position and visibility.'),
  wc:inclusionGuide('White inclusions in the crown','WC','WC describes white or light inclusions in the crown, the upper sloping facets around the table. Read this area-specific observation alongside the clarity grade.'),
  carat:{title:'Carat guide',image:'Carat',text:"Carat measures a diamond's weight, not its size (1 carat = 0.2 grams). Two diamonds with the same carat weight can still look different in size depending on how they're cut and proportioned."},
  color:{title:'Color guide',image:'Color',entries:DIAMOND_COLOR_GUIDE},
  clarity:{title:'Clarity guide',image:'Carity',entries:DIAMOND_CLARITY_GUIDE},
  cut:{title:'Cut guide',image:'Cut',entries:DIAMOND_CUT_GUIDE},
  certificate:{title:'Certificate guide',entries:DIAMOND_CERTIFICATE_GUIDE},
  origin:{title:'Origin guide',text:'Origin identifies a natural or lab-grown diamond. Check the grading report for the stated origin.'},
  shape:{title:'Shape guide',image:'Shape',entries:DIAMOND_SHAPE_GUIDE},
  polish:{title:'Polish guide',image:'Polish',entries:DIAMOND_POLISH_GUIDE},
  symmetry:{title:'Symmetry guide',image:'Symmetry',entries:DIAMOND_SYMMETRY_GUIDE},
  fluorescence:{title:'Fluorescence guide',image:'Florescence',entries:DIAMOND_FLUORESCENCE_GUIDE},
  table:{title:'Table % guide',image:'Table',text:"The table is the flat facet on the top of a diamond. Table % compares its width to the diamond's overall width. Different table proportions can affect how a diamond reflects light; commonly referenced ranges (for example, roughly 54–62% on round diamonds) are general guidance rather than a strict rule, and can vary by shape."},
  depth:{title:'Depth % guide',image:'Depth',text:'Depth compares the height of a diamond to its width. Read this proportion alongside the cut grade and other measurements in its grading report.'},
  lwratio:{title:'Length / Width Ratio guide',image:'Lenght_Width_Ratio',text:"Length/Width Ratio compares a diamond's length to its width. A ratio near 1.00 generally corresponds to more square or round proportions, while a higher ratio describes a more elongated shape. This is most relevant for fancy shapes such as Oval, Pear, Marquise, and Emerald, and preferred proportions are largely a matter of personal taste."},
  measurements:{title:'Measurements guide',diagram:true,text:'Measurements are in millimetres. Round diamonds list minimum diameter - maximum diameter x depth; other shapes list length x width x depth. For example, 6.37-6.41 x 3.99 mm describes a round diamond about 6.4 mm across and 3.99 mm deep. These dimensions describe physical size, while carat describes weight.',source:'https://www.gia.edu/dam/migrated-assets/docs/doc1/GIA_GuidetoUnderstandingReports_DiamondGradingReport.pdf'},
  comment:{title:'Comments guide',text:'Comments describe additional clarity characteristics. A slash separates listed characteristics; it is not a numerical grade. Read these notes with the clarity grade and inclusion plot, rather than judging naked-eye visibility from the words alone.',entries:[
    {key:'cloud',label:'Cloud',description:'A cluster of tiny pinpoint inclusions within the diamond.'},
    {key:'pinpoint',label:'Pinpoint',description:'A very small crystal inclusion that looks like a tiny dot at 10x magnification.'},
    {key:'combined',label:'Cloud / Pinpoint',description:'Both a cluster of pinpoints and individual pinpoint inclusions are listed for this diamond.'},
  ],source:'https://4cs.gia.edu/en-us/blog/diamond-inclusions-defined/'},
  milky:{title:'Transparency guide',text:'Milky describes a hazy appearance that can reduce transparency. It is a separate observation from fluorescence. Inspect the actual diamond or its video in normal light.',entries:[
    {key:'milky-levels',label:'M0 / M1 / M2 / M3',description:'Milkiness codes describe the degree of haze. M1 indicates light, M2 medium and M3 heavy milkiness. Compare transparency in the diamond images and video alongside this information.'},
  ],source:TRADE_SOURCE,secondarySource:'https://www.pndiamonds.com/grading-system'},
};

@Component({selector:'app-diamond-hint',standalone:true,imports:[HintButton,TranslatePipe],styles:`:host { display:inline-flex; vertical-align:middle; }
  .measurement-diagram { background:#f4f1ea; border:1px solid #d8cfc1; border-radius:6px; padding:16px; margin-bottom:18px; }
  .measurement-diagram svg { display:block; width:100%; height:auto; }
  .diagram-legend { display:flex; justify-content:space-around; gap:8px; font-size:13px; color:#71685d; }
  `,template:`
  <app-hint-button [label]="guide().title | translate">
    @if(guide().image; as image) { <div class="tr-hint-diagram"><img [src]="'/assets/img/hint/'+image+'.jpg'" [alt]="guide().title | translate" decoding="async"></div> }
    @if(guide().diagram) {
      <div class="measurement-diagram" role="img" [attr.aria-label]="'Diamond dimensions: face-up diameter and side-view depth' | translate">
        <svg viewBox="0 0 400 160" aria-hidden="true" fill="none" stroke="#a18758" stroke-width="1.5">
          <circle cx="100" cy="72" r="48" fill="#fff"/><path d="M66 38h68l14 34-14 34H66L52 72z M66 38l68 68 M134 38l-68 68 M52 72h96 M100 24v96" stroke="#d8cfc1"/>
          <path d="M52 136h96 M52 130v12 M148 130v12"/><path d="m58 132-6 4 6 4 m84-8 6 4-6 4"/>
          <path d="m232 58 20-24h66l20 24-53 67z" fill="#fff"/><path d="M232 58h106 M252 34l33 91 33-91 M252 34l-4 24 37 67 37-67-4-24" stroke="#d8cfc1"/>
          <path d="M362 34v91 M356 34h12 M356 125h12 m-10-85 4-6 4 6 m-8 79 4 6 4-6"/>
        </svg>
        <div class="diagram-legend"><span>{{ 'Face-up diameter' | translate }}</span><span>{{ 'Total depth' | translate }}</span></div>
      </div>
    }
    @if(guide().text; as text) { <p>{{ text | translate }}</p> }
    @if(guide().entries; as entries) { <dl>@for(entry of entries;track entry.key){<dt>{{ entry.label | translate }}</dt><dd>{{ entry.description | translate }}</dd>}</dl> }
  </app-hint-button>`})
export class DiamondHint {
  readonly topic=input.required<string>();
  readonly guide=computed(()=>GUIDES[this.topic().toLowerCase().replace(/[^a-z]/g,'')]??{
    title:this.topic()+' guide',
    text:'Additional diamond characteristics. Read alongside the clarity grade, grading report and diamond images.',
  });
}
