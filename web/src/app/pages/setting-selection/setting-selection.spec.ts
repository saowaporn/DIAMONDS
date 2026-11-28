import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SettingSelection } from './setting-selection';
import { RingSettingsApiService } from '../../shared/ring-settings-api.service';

describe('Setting filter reset',()=>{
  it('removes every restriction and shows all setting styles and materials',async()=>{
    TestBed.configureTestingModule({providers:[provideRouter([]),{provide:RingSettingsApiService,useValue:{getAllSettings:async()=>[
      {id:'one',settingType:'Solitaire',shape:'Round',material:'silver',name:'Silver ring',price:'100',images:{gold:{front:''}}},
      {id:'two',settingType:'Halo',shape:'Oval',material:'18k',name:'Gold ring',price:'200',images:{white_gold:{front:''}}},
    ]}}]});
    const fixture=TestBed.createComponent(SettingSelection);await fixture.whenStable();fixture.detectChanges();
    const page=fixture.componentInstance;expect(page.cards().length).toBe(1);
    fixture.nativeElement.querySelector('app-clear-filters button').click();fixture.detectChanges();
    expect(page.cards().length).toBe(2);expect(page.materialFilter().size).toBe(0);
    expect(page.shapeFilter()).toEqual([]);expect(page.colorFilter()).toEqual([]);expect(page.settingTypeFilter()).toEqual([]);
    page.setShape('Round');page.setShape('Oval');
    page.setSettingType('Solitaire');page.setSettingType('Halo');
    page.toggleMaterial('silver');page.toggleMaterial('18k');
    page.setColor('gold');page.setColor('white_gold');fixture.detectChanges();
    expect(page.cards().length).toBe(2);
    expect(page.shapeFilter()).toEqual(['Round','Oval']);
    expect(page.settingTypeFilter()).toEqual(['Solitaire','Halo']);
    page.setColor('white_gold');expect(page.cards().length).toBe(1);
    expect(page.cards()[0].row.id).toBe('one');
  });
});
