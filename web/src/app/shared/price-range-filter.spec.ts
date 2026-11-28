import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PriceRangeFilter } from './price-range-filter';
@Component({standalone:true,imports:[PriceRangeFilter],template:'<app-price-range-filter [min]="range.min" [max]="range.max" (rangeChange)="range=$event" />'})
class PriceHost { range={min:0,max:2000000}; }
describe('Shared Jewelry and Diamond price range',()=>{
  it('keeps the range sliders and numeric fields synchronized, including crossed bounds',()=>{
    const fixture=TestBed.createComponent(PriceHost);fixture.detectChanges();
    const inputs=fixture.nativeElement.querySelectorAll('input[type=number]') as NodeListOf<HTMLInputElement>;
    inputs[1].value='10000';inputs[1].dispatchEvent(new Event('change'));fixture.detectChanges();
    expect(fixture.componentInstance.range).toEqual({min:0,max:10000});
    const ranges=fixture.nativeElement.querySelectorAll('input[type=range]') as NodeListOf<HTMLInputElement>;
    expect(ranges[1].value).toBe('10000');
    ranges[0].value='5000';ranges[0].dispatchEvent(new Event('input'));fixture.detectChanges();
    expect(inputs[0].value).toBe('5000');
    inputs[1].value='2000';inputs[1].dispatchEvent(new Event('change'));fixture.detectChanges();
    expect(fixture.componentInstance.range).toEqual({min:5000,max:5000});
  });
});
