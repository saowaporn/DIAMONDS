import { SelectedSetting } from './setting-selection.service';
import { DiamondApiData } from './product-selection.service';
import { JewelryConfiguration } from './jewelry-order';

export interface SavedRingItem {
  quantity?: number;
  jewelrySnapshot?: JewelryConfiguration;
  requiresQuote?: boolean;
  id: string;
  addedAt: number;
  settingId?: string;
  settingName: string;
  settingImage: string;
  settingMaterialLabel: string;
  settingColorLabel: string;
  ringSize?: string;
  settingPrice: number;
  diamondId?: string;
  diamondTitle: string;
  diamondImage: string;
  diamondPrice: number;
  totalPrice: number;
  settingSnapshot?: SelectedSetting;
  diamondSnapshot?: DiamondApiData;
}
