import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { GlobalChatPage } from '@/pages/GlobalChatPage'
import { CommunityChatPage } from '@/pages/CommunityChatPage'
import { DiaryPage } from '@/pages/DiaryPage'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAppStore } from '@/store/useAppStore'
const queryClient = new QueryClient();
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthed = useAppStore(s => s.isAuthed);
  const currentUser = useAppStore(s => s.currentUser);
  if (!isAuthed) return <Navigate to="/" />;
  if (!currentUser?.onboarded) return <Navigate to="/" />;
  return <AppLayout container className="bg-grid min-h-screen">{children}</AppLayout>;
}
const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/global",
    element: <ProtectedRoute><GlobalChatPage /></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/community/:id",
    element: <ProtectedRoute><CommunityChatPage /></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/diary",
    element: <ProtectedRoute><DiaryPage /></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
]);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>,
)