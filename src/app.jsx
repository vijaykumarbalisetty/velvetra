import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';

import Welcome from './pages/Welcome';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import Designers from './pages/Designers';
import Projects from './pages/Projects';
import DesignStudio from './pages/DesignStudio';
import AddDesigner from './pages/AddDesigner';
import DesignSection from './pages/DesignSection';
import ManageDesign from './pages/ManageDesign';
import AdminLayout from './components/AdminLayout';

const AuthenticatedApp = () => {
    const { isLoadingAuth } = useAuth();

    if (isLoadingAuth) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-muted border-t-primary rounded-full animate-spin"></div>
                    <p className="text-sm text-muted-foreground font-medium">Loading VELVETRA...</p>
                </div>
            </div>
        );
    }

    return (
        <Routes>
            <Route path="/" element={<Navigate to="/Welcome" replace />} />
            <Route path="/Welcome" element={<Welcome />} />
            <Route path="/AdminLogin" element={<AdminLogin />} />
            {/* 3-Step flow (standalone, no sidebar) */}
            <Route path="/AddDesigner" element={<AddDesigner />} />
            <Route path="/DesignSection" element={<DesignSection />} />
            <Route path="/ManageDesigns" element={<ManageDesign />} />

            {/* Admin layout with sidebar */}
            <Route element={<AdminLayout />}>
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                <Route path="/Designers" element={<Designers />} />
                <Route path="/Projects" element={<Projects />} />
                <Route path="/DesignStudio" element={<DesignStudio />} />
            </Route>
            <Route path="*" element={<PageNotFound />} />
        </Routes>
    );
};

function App() {
    return (
        <AuthProvider>
            <QueryClientProvider client={queryClientInstance}>
                <Router>
                    <AuthenticatedApp />
                </Router>
                <Toaster />
            </QueryClientProvider>
        </AuthProvider>
    )
}

export default App