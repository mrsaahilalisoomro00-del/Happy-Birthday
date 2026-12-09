import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CreatorDashboard } from './components/CreatorDashboard';
import { RecipientSurprisePage } from './components/RecipientSurprisePage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CreatorDashboard />} />
          <Route path="/birthday/:id" element={<RecipientSurprisePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
