import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { WorkspaceShell } from './components/WorkspaceShell.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { OpportunitiesPage } from './pages/OpportunitiesPage.tsx';
import { IntakePage } from './pages/IntakePage.tsx';
import { RequirementsPage } from './pages/RequirementsPage.tsx';
import { ComplianceMatrixPage } from './pages/ComplianceMatrixPage.tsx';
import { EvidenceLibraryPage } from './pages/EvidenceLibraryPage.tsx';
import { ProposalsPage } from './pages/ProposalsPage.tsx';
import { ReviewPage } from './pages/ReviewPage.tsx';
import { CollaborationPage } from './pages/CollaborationPage.tsx';
import { SubmissionsPage } from './pages/SubmissionsPage.tsx';
import { AnalyticsPage } from './pages/AnalyticsPage.tsx';
import { FeaturesPage } from './pages/FeaturesPage.tsx';
import { BusinessPage } from './pages/BusinessPage.tsx';
import { DocsPage } from './pages/DocsPage.tsx';
import { AdminDemoPage } from './pages/AdminDemoPage.tsx';
import { PrivacyPage } from './pages/PrivacyPage.tsx';

function RouteView() {
  const { currentPath } = useWorkspace();
  const normalized = currentPath.replace(/\/+$/, '') || '/';

  if (normalized === '/') {
    return <LandingPage />;
  }

  let page: React.ReactNode;
  switch (normalized) {
    case '/demo':
    case '/dashboard':
      page = <DashboardPage />;
      break;
    case '/opportunities':
      page = <OpportunitiesPage />;
      break;
    case '/intake':
      page = <IntakePage />;
      break;
    case '/requirements':
      page = <RequirementsPage />;
      break;
    case '/compliance':
      page = <ComplianceMatrixPage />;
      break;
    case '/knowledge':
      page = <EvidenceLibraryPage />;
      break;
    case '/proposals':
      page = <ProposalsPage />;
      break;
    case '/review':
      page = <ReviewPage />;
      break;
    case '/collaboration':
      page = <CollaborationPage />;
      break;
    case '/submissions':
      page = <SubmissionsPage />;
      break;
    case '/analytics':
      page = <AnalyticsPage />;
      break;
    case '/features':
      page = <FeaturesPage />;
      break;
    case '/business':
      page = <BusinessPage />;
      break;
    case '/docs':
      page = <DocsPage />;
      break;
    case '/admin-demo':
      page = <AdminDemoPage />;
      break;
    case '/privacy':
      page = <PrivacyPage />;
      break;
    default:
      page = <DashboardPage />;
      break;
  }

  return <WorkspaceShell>{page}</WorkspaceShell>;
}

export default function App() {
  return (
    <WorkspaceProvider>
      <RouteView />
    </WorkspaceProvider>
  );
}
