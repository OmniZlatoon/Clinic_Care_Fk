import { useEffect, useState } from 'react';
import { createClinicCareApiClient } from './core/api/clinicCareApi.js';
import ClinicCareView from './views/ClinicCareView.jsx';

function App() {
  const [markup, setMarkup] = useState(() => window.__clinicCareMarkup || '');

  useEffect(() => {
    window.__clinicCareApi = createClinicCareApiClient();
    if (import.meta.env.DEV) {
      window.__clinicCareLoadDemoCredentials = async () => {
        const response = await fetch('/__local-demo-admin', { cache: 'no-store' });
        if (response.status === 404) return null;
        if (!response.ok) throw new Error('Unable to load local bootstrap credentials.');
        const credentials = await response.json();
        if (typeof credentials.username !== 'string' || typeof credentials.password !== 'string') {
          throw new Error('The local bootstrap credential response is invalid.');
        }
        return credentials;
      };
    }
    window.__clinicCareRender = setMarkup;
    window.initializeClinicCare();

    return () => {
      window.disposeClinicCare();
      window.__clinicCareRender = null;
      window.__clinicCareApi = null;
      window.__clinicCareLoadDemoCredentials = null;
    };
  }, []);

  return <ClinicCareView markup={markup} />;
}

export default App;
