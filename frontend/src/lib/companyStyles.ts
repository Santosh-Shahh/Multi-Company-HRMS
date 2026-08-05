import type { MockCompany, CompanyStatus } from '@/lib/mockData';

/** Tailwind can't resolve dynamically built class strings, so accent → class is a static lookup. */
export const COMPANY_LOGO_STYLES: Record<MockCompany['logoAccent'], string> = {
  'series-1': 'bg-series-1/10 text-series-1',
  'series-2': 'bg-series-2/10 text-series-2',
  'series-3': 'bg-series-3/10 text-series-3',
  'series-4': 'bg-series-4/10 text-series-4',
  'series-5': 'bg-series-5/10 text-series-5',
  'series-7': 'bg-series-7/10 text-series-7',
};

export const COMPANY_STATUS_LABEL: Record<CompanyStatus, string> = {
  ACTIVE: 'Active',
  ONBOARDING: 'Onboarding',
  AT_RISK: 'At risk',
};

export const COMPANY_STATUS_VARIANT: Record<CompanyStatus, 'success' | 'info' | 'warning'> = {
  ACTIVE: 'success',
  ONBOARDING: 'info',
  AT_RISK: 'warning',
};
