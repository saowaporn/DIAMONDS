export interface NumberRange {
  min: number;
  max: number;
}

export interface ScaleValuesFilter {
  values: string[];
}

export interface DiamondFilters {
  origin?: 'NATURAL' | 'LAB_GROWN';
  carat?: NumberRange;
  price?: NumberRange;
  color?: ScaleValuesFilter;
  clarity?: 'ALL' | ScaleValuesFilter;
  cut?: 'ALL' | ScaleValuesFilter;
  polish?: 'ALL' | ScaleValuesFilter;
  symmetry?: 'ALL' | ScaleValuesFilter;
  fluorescence?: 'ALL' | ScaleValuesFilter;
  certificate?: 'ALL' | string | ScaleValuesFilter;
  table?: NumberRange;
  depth?: NumberRange;
  lwRatio?: NumberRange;
}
