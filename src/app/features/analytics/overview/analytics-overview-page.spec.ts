import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalyticsOverviewPage } from './analytics-overview-page';

describe('AnalyticsOverviewPage', () => {
  let component: AnalyticsOverviewPage;
  let fixture: ComponentFixture<AnalyticsOverviewPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnalyticsOverviewPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnalyticsOverviewPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
