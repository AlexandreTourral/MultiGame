import { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import DistrictNoirApp from './games/district-noir/DistrictNoirApp';
import { TABLE_ROUTES } from './games/tableRoutes';

export default function App() {
  return (
    <Suspense>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/district-noir/*" element={<DistrictNoirApp />} />
        {TABLE_ROUTES.map(({ path, Page }) => (
          <Route key={path} path={path} element={<Page key={path} />} />
        ))}
      </Routes>
    </Suspense>
  );
}
