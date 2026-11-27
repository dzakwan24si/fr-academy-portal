import React from 'react';
import { createRoot } from 'react-dom/client';
import MonitoringMandorApp from './MonitoringMandorApp.jsx';

const MonitoringMandorPage = () => {
    return <MonitoringMandorApp />;
};

export default MonitoringMandorPage;

const container = document.getElementById('monitoring-mandor-root');
if (container) {
    createRoot(container).render(
        <React.StrictMode>
            <MonitoringMandorPage />
        </React.StrictMode>
    );
}
