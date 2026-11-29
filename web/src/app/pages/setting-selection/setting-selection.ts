import { CatalogSort } from '../../shared/catalog-sort';
import { TranslatePipe } from '../../shared/i18n/translate.pipe';
import { ClearFilters } from '../../shared/clear-filters';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { RingSetting, RingSettingsApiService } from '../../shared/ring-settings-api.service';
import { SettingSelectionService } from '../../shared/setting-selection.service';
import { ProductSelectionService } from '../../shared/product-selection.service';
import { HintButton } from '../../shared/hint-button/hint-button';
import { RingFlowHeader } from '../../shared/ring-flow-header/ring-flow-header';
import { ProductCardContent } from '../../shared/product-card-content';
import { LanguageService } from '../../shared/i18n/language.service';
import { DIAMOND_SHAPE_GUIDE } from '../../shared/diamond-scales';
import {
  COLOR_GUIDE,
  MATERIAL_GUIDE,
  RING_SETTING_MATERIALS,
  RING_SETTING_SHAPES,
  RING_SETTING_STYLES,
  SETTING_STYLE_GUIDE,
  getDefaultColorKey,
  groupBySettingType,
  materialLabel,
  resolveAngleImage,
  resolveGroupRow,
  settingStyleIconPath,
  shapeIconPath,
} from '../../shared/ring-setting-filters';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

const COLOR_FILTER_OPTIONS = [
  { key: 'gold', label: 'Yellow Gold' },
  { key: 'pink_gold', label: 'Pink Gold' },
  { key: 'white_gold', label: 'White Gold' },
];

function parsePrice(price: string): number {
  const cleaned = (price || '').replace(/,/g, '').replace(/[^0-9.-]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

@Component({
  selector: 'app-setting-selection',
  standalone: true,
  imports: [CatalogSort, ClearFilters, TranslatePipe, HintButton, RingFlowHeader, ProductCardContent],
  templateUrl: './setting-selection.html',
})
export class SettingSelection {
  private readonly productSelection = inject(ProductSelectionService);
  private readonly language = inject(LanguageService);
  cardMeta(row: RingSetting): string { return `${this.language.translate(materialLabel(row.material))} · ${this.language.translate(row.settingType)}`; }
  cardPrice(row: RingSetting): string { return `${this.language.translate('THB')} ${this.formatPrice(row.price)}`; }
  private readonly ringSettingsApi = inject(RingSettingsApiService);
  private readonly settingSelection = inject(SettingSelectionService);
  private readonly router = inject(Router);

  readonly shapes = RING_SETTING_SHAPES;
  readonly settingStyles = RING_SETTING_STYLES;
  readonly shapeIconPath = shapeIconPath;
  readonly settingStyleIconPath = settingStyleIconPath;
  readonly materials = RING_SETTING_MATERIALS;
  readonly colorOptions = COLOR_FILTER_OPTIONS;
  readonly materialGuide = MATERIAL_GUIDE;
  readonly colorGuide = COLOR_GUIDE;
  readonly settingGuide = SETTING_STYLE_GUIDE;
  readonly shapeGuide = DIAMOND_SHAPE_GUIDE;

  readonly loading = signal(true);
  readonly allSettings = signal<RingSetting[]>([]);

  readonly shapeFilter = signal<string[]>([]);
  readonly materialFilter = signal<Set<string>>(new Set(['silver']));
  readonly colorFilter = signal<string[]>(['gold']);
  readonly settingTypeFilter = signal<string[]>(['Solitaire']);
  readonly sortBy = signal<SortOption>('featured');

  readonly settingGroups = computed(() => groupBySettingType(this.allSettings()));

  readonly cards = computed(() => {
    const shapeFilter = this.shapeFilter();
    const selectedMaterials = this.materialFilter();
    const color = this.colorFilter();
    const settingType = this.settingTypeFilter();
    const shapesToShow = shapeFilter.length ? shapeFilter : this.shapes;
    const materialsToShow = selectedMaterials.size
      ? Array.from(selectedMaterials)
      : this.materials.map((m) => m.value);

    const groups = settingType.length
      ? this.settingGroups().filter((g) => settingType.some(type=>g.settingType.toLowerCase() === type.toLowerCase()))
      : this.settingGroups();

    const seen = new Set<string>();
    const result: { row: RingSetting; colorKey: string }[] = [];

    groups.forEach((group) => {
      shapesToShow.forEach((shape) => {
        materialsToShow.forEach((material) => {
          const row = resolveGroupRow(group, { shape, material });
          if (!row || seen.has(row.id)) return;
          seen.add(row.id);

          const colors=color.length ? (row.material==='platinum' ? (color.includes('white_gold')?['platinum']:[]) : color.filter(key=>!!row.images?.[key])) : [getDefaultColorKey(row)];
          for(const colorKey of colors)result.push({row,colorKey});
        });
      });
    });

    const sortBy = this.sortBy();
    if (sortBy === 'price-asc') {
      result.sort((a, b) => parsePrice(a.row.price) - parsePrice(b.row.price));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => parsePrice(b.row.price) - parsePrice(a.row.price));
    }

    return result;
  });

  constructor() {
    this.ringSettingsApi
      .getAllSettings()
      .then((settings) => this.allSettings.set(settings))
      .catch((err) => console.error('Error loading ring settings:', err))
      .finally(() => this.loading.set(false));
  }

  setShape(shape: string | null): void {
    this.shapeFilter.update(values=>shape===null?[]:values.includes(shape)?values.filter(v=>v!==shape):[...values,shape]);
  }
  clearFilters():void {
    this.shapeFilter.set([]);this.materialFilter.set(new Set());this.colorFilter.set([]);
    this.settingTypeFilter.set([]);this.sortBy.set('featured');
  }

  toggleMaterial(material: string): void {
    const next = new Set(this.materialFilter());
    if (next.has(material)) next.delete(material);
    else next.add(material);
    this.materialFilter.set(next);
  }

  isMaterialSelected(material: string): boolean {
    return this.materialFilter().has(material);
  }

  setColor(color: string | null): void {
    this.colorFilter.update(values=>color===null?[]:values.includes(color)?values.filter(v=>v!==color):[...values,color]);
  }

  setSettingType(settingType: string | null): void {
    this.settingTypeFilter.update(values=>settingType===null?[]:values.includes(settingType)?values.filter(v=>v!==settingType):[...values,settingType]);
  }

  setSortBy(value: string): void {
    this.sortBy.set(value as SortOption);
  }

  materialLabelFor(value: string): string {
    return materialLabel(value);
  }

  availableColorKeys(row: RingSetting): string[] {
    return Object.keys(row.images || {});
  }

  formatPrice(price: string): string {
    return parsePrice(price).toLocaleString('th-TH');
  }

  previewImage(row: RingSetting, colorKey: string): string {
    return row.images?.[colorKey]?.front || row.images?.[getDefaultColorKey(row)]?.front || '';
  }

  hoverImage(row: RingSetting, colorKey: string): string {
    return resolveAngleImage(row.images, colorKey, 'top1') || this.previewImage(row, colorKey);
  }

  selectSetting(row: RingSetting, colorKey: string): void {
    this.productSelection.clearSelectedDiamond();
    this.settingSelection.setSelectedSetting({
      settingId: row.id,
      settingType: row.settingType,
      name: row.name,
      shape: row.shape,
      material: row.material,
      color: colorKey,
      price: row.price,
      images: row.images,
    });

    this.router.navigateByUrl('/jewelry/setting-detail');
  }
}
