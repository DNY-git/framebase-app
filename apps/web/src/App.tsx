import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useEffect } from 'react';
import { ProtectedRoute } from './layouts/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { InvitationAcceptPage } from './pages/InvitationAcceptPage';
import { GoogleCallbackPage } from './pages/GoogleCallbackPage';
import { NotFound } from './pages/NotFound';
import { Unauthorized } from './pages/Unauthorized';
import { LandingPage } from './pages/LandingPage';
import { useAuthStore } from './stores/auth-store';
import './styles/globals.css';

const AppShell = lazy(() => import('./layouts/AppShell').then((m) => ({ default: m.AppShell })));
const UiLab = lazy(() => import('./pages/UiLab').then((m) => ({ default: m.UiLab })));
const Dashboard = lazy(() =>
  import('./features/dashboard/Dashboard').then((m) => ({ default: m.Dashboard })),
);
const EquipmentList = lazy(() =>
  import('./features/equipment/EquipmentList').then((m) => ({ default: m.EquipmentList })),
);
const EquipmentDetailPage = lazy(() =>
  import('./features/equipment/EquipmentDetailPage').then((m) => ({ default: m.EquipmentDetailPage })),
);
const MaterialList = lazy(() =>
  import('./features/inventory/MaterialList').then((m) => ({ default: m.MaterialList })),
);
const TransactionLedger = lazy(() =>
  import('./features/inventory/TransactionLedger').then((m) => ({ default: m.TransactionLedger })),
);
const DeliveryForm = lazy(() =>
  import('./features/inventory/DeliveryForm').then((m) => ({ default: m.DeliveryForm })),
);
const TaskConsumption = lazy(() =>
  import('./features/tasks/TaskConsumption').then((m) => ({ default: m.TaskConsumption })),
);
const TaskBoard = lazy(() => import('./features/tasks/TaskBoard').then((m) => ({ default: m.TaskBoard })));
const TaskDetail = lazy(() => import('./features/tasks/TaskDetail').then((m) => ({ default: m.TaskDetail })));
const AiAssistant = lazy(() => import('./features/ai/AiAssistant').then((m) => ({ default: m.AiAssistant })));
const ProjectsList = lazy(() =>
  import('./features/projects/ProjectsList').then((m) => ({ default: m.ProjectsList })),
);
const Team = lazy(() => import('./features/team/Team').then((m) => ({ default: m.Team })));
const Reports = lazy(() => import('./features/reports/Reports').then((m) => ({ default: m.Reports })));
const Documents = lazy(() =>
  import('./features/documents/Documents').then((m) => ({ default: m.Documents })),
);
const AuditLog = lazy(() => import('./features/audit/AuditLog').then((m) => ({ default: m.AuditLog })));
const SettingsPage = lazy(() =>
  import('./features/settings/Settings').then((m) => ({ default: m.SettingsPage })),
);
const ProjectDetail = lazy(() =>
  import('./features/projects/ProjectDetail').then((m) => ({ default: m.ProjectDetail })),
);

function ScrollToPage() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

function TokenAware({ children }: { children: (token: string) => React.ReactNode }) {
  const { token } = useAuthStore();
  return <>{children(token)}</>;
}

function ProjectsPageWrapper() {
  return <ProjectsList />;
}

function ProjectDetailPageWrapper() {
  return <ProjectDetail />;
}

function ReportsPage() {
  return <Reports />;
}

function AuditPage() {
  return <AuditLog />;
}

function SettingsPageWrapper() {
  return <SettingsPage />;
}

function ProfileSettingsPage() {
  return <SettingsPage />;
}

function FetchUserOnMount() {
  const { isAuthenticated, fetchUser, user } = useAuthStore();
  useEffect(() => {
    if (isAuthenticated && !user) {
      fetchUser();
    }
  }, [isAuthenticated, user, fetchUser]);
  return null;
}

export function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <FetchUserOnMount />
        <ScrollToPage />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/invitations/:token" element={<InvitationAcceptPage />} />
            <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
            <Route path="/ui-lab" element={<UiLab />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="projects" element={<ProjectsPageWrapper />} />
                <Route path="team" element={<Team />} />
                <Route path="projects/:id" element={<ProjectDetailPageWrapper />} />
                <Route path="tasks" element={<TaskBoard />} />
                <Route path="tasks/:taskId" element={<TaskDetail />} />
                <Route
                  path="tasks/consumption"
                  element={<TokenAware>{(t) => <TaskConsumption token={t} />}</TokenAware>}
                />
                <Route path="equipment" element={<EquipmentList />} />
                <Route
                  path="equipment/:id"
                  element={<TokenAware>{(t) => <EquipmentDetailPage token={t} />}</TokenAware>}
                />
                <Route path="inventory" element={<MaterialList />} />
                <Route path="inventory/transactions" element={<TransactionLedger />} />
                <Route path="inventory/deliveries" element={<DeliveryForm />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="documents" element={<Documents />} />
                <Route path="ai" element={<TokenAware>{(t) => <AiAssistant token={t} />}</TokenAware>} />
                <Route path="audit" element={<AuditPage />} />
                <Route path="settings" element={<SettingsPageWrapper />} />
                <Route path="settings/profile" element={<ProfileSettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </QueryClientProvider>
    </BrowserRouter>
  );
}
