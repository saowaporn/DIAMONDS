import { DiamondFilterService } from './diamond-filter.service';

describe('Diamond origin filters', () => {
  const service = new DiamondFilterService();
  const rows = [
    { id: 'natural', origin: 'Natural', shape: 'Round', carat: '1', price: '100000' },
    { id: 'lab', origin: 'Lab-Grown Diamond', shape: 'Round', carat: '1', price: '20000' },
    { id: 'lab-large', origin: 'lab grown', shape: 'Oval', carat: '2', price: '40000' },
    { id: 'unknown', origin: '', shape: 'Round', carat: '1', price: '15000' },
  ];
  it('separates natural and lab-grown without treating an unknown origin as natural', () => {
    expect(service.filterRows(rows, { origin: 'NATURAL' }).map(row => row.id)).toEqual(['natural']);
    expect(service.filterRows(rows, { origin: 'LAB_GROWN' }).map(row => row.id)).toEqual(['lab', 'lab-large']);
    expect(service.filterRows(rows, {}).length).toBe(4);
  });
  it('combines origin with the setting shape, carat and price before pagination', () => {
    expect(service.filterRows(rows, { origin: 'LAB_GROWN', shape: 'ROUND', carat: { min: 0.5, max: 1.5 }, price: { min: 10000, max: 30000 } }).map(row => row.id)).toEqual(['lab']);
    expect(service.filterRows(rows, { origin: 'NATURAL', price: { min: 0, max: 30000 } })).toEqual([]);
  });
});
