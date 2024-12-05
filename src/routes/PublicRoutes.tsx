import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '@/layouts/PublicLayout';
import { TermsOfService, PrivacyPolicy } from '@/pages/mainpages';
import { MAIN_ROUTES } from '@/routings/mainRoutes';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        {/* <Route
          path={PUBLIC_ROUTES.AGENTS_MESSAGES}
          element={<ShareMessages />}
        /> */}
        <Route path="/login" element={<Navigate to={MAIN_ROUTES.HOME} />} />
        <Route
          path={PUBLIC_ROUTES.PRIVACY_POLICY}
          element={<PrivacyPolicy />}
        />
        <Route
          path={PUBLIC_ROUTES.TERMS_OF_SERVICE}
          element={<TermsOfService />}
        />
        {/* Auth routes */}
        <Route path="/*" element={<Navigate to={MAIN_ROUTES.HOME} />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
