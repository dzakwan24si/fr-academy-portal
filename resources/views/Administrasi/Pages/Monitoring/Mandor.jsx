import React from 'react';
import { createRoot } from 'react-dom/client';
import MandorApp from './MandorApp.jsx';

const MandorPage = () => {
    return <MandorApp />;
};

export default MandorPage;

const container = document.getElementById('mandor-root');
if (container) {
    createRoot(container).render(
        <React.StrictMode>
            <MandorPage />
        </React.StrictMode>
    );
}
