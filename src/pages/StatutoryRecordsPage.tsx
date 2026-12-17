import { useSearchParams } from 'react-router-dom';
import { StatutoryRecordsPanel, type StatutoryTab } from './StatutoryRecordsPanel';

function parseTab(value: string | null): StatutoryTab {
  return value === 'esi' ? 'esi' : 'pf';
}

export function StatutoryRecordsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));

  const setTab = (tab: StatutoryTab) => {
    setSearchParams(tab === 'pf' ? {} : { tab }, { replace: true });
  };

  return (
    <div className="transactions-page statutory-records-page">
      <div className="page-header statutory-records-page__header">
        <div>
          <h1 className="page-title">PF &amp; ESI</h1>
          <p className="page-subtitle">
            Manual monthly provident fund and employees&apos; state insurance records
          </p>
        </div>
      </div>

      <div className="page-tabs" role="tablist" aria-label="Record type">
        <button
          type="button"
          role="tab"
          id="statutory-tab-pf"
          className={`page-tab ${activeTab === 'pf' ? 'page-tab--active' : ''}`}
          aria-selected={activeTab === 'pf'}
          aria-controls="statutory-panel-pf"
          onClick={() => setTab('pf')}
        >
          PF
        </button>
        <button
          type="button"
          role="tab"
          id="statutory-tab-esi"
          className={`page-tab ${activeTab === 'esi' ? 'page-tab--active' : ''}`}
          aria-selected={activeTab === 'esi'}
          aria-controls="statutory-panel-esi"
          onClick={() => setTab('esi')}
        >
          ESI
        </button>
      </div>

      <div
        role="tabpanel"
        id={activeTab === 'pf' ? 'statutory-panel-pf' : 'statutory-panel-esi'}
        aria-labelledby={activeTab === 'pf' ? 'statutory-tab-pf' : 'statutory-tab-esi'}
      >
        <StatutoryRecordsPanel key={activeTab} tab={activeTab} />
      </div>
    </div>
  );
}