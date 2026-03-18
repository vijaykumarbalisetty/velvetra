import React, { useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { Crown, Users, Palette, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const NAV_ITEMS = [
    { path: "/AdminDashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/Designers", label: "Designers", icon: Users },
    { path: "/Projects", label: "Projects", icon: Palette },
];

export default function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const isAdmin = localStorage.getItem("velvetra_admin");
        if (!isAdmin) {
            navigate("/AdminLogin");
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("velvetra_admin");
        localStorage.removeItem("velvetra_designer");
        toast.success("Logged out successfully");
        navigate("/Welcome");
    };

    // Also add AddDesigner shortcut


    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <aside className="hidden md:flex w-64 bg-sidebar flex-col border-r border-sidebar-border">
                <div className="p-6 border-b border-sidebar-border">
                    <Link to="/AdminDashboard" className="flex items-center gap-2">
                        <Crown className="w-7 h-7 text-sidebar-primary" />
                        <span className="font-heading text-xl font-bold text-sidebar-foreground">VELVETRA</span>
                    </Link>
                    <p className="text-xs text-sidebar-foreground/50 mt-1">Admin Panel</p>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${isActive
                                        ? "bg-sidebar-accent text-sidebar-primary"
                                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                                    }`}
                            >
                                <item.icon className="w-5 h-5" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-sidebar-border">
                    <Button
                        variant="ghost"
                        onClick={handleLogout}
                        className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                    >
                        <LogOut className="w-5 h-5" />
                        Logout
                    </Button>
                </div>
            </aside>

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-sidebar border-b border-sidebar-border px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Crown className="w-6 h-6 text-sidebar-primary" />
                    <span className="font-heading text-lg font-bold text-sidebar-foreground">VELVETRA</span>
                </div>
                <div className="flex items-center gap-2">
                    {NAV_ITEMS.map((item) => (
                        <Link key={item.path} to={item.path}>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={location.pathname === item.path ? "text-sidebar-primary" : "text-sidebar-foreground/70"}
                            >
                                <item.icon className="w-5 h-5" />
                            </Button>
                        </Link>
                    ))}
                    <Button variant="ghost" size="icon" onClick={handleLogout} className="text-sidebar-foreground/70">
                        <LogOut className="w-5 h-5" />
                    </Button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <div className="md:p-8 p-4 pt-16 md:pt-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}