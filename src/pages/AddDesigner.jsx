import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchApi } from "@/api/apiClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Crown, Eye, EyeOff, UserPlus, ArrowRight, Users, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import StepIndicator from "../components/StepIndicator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const STEPS = [
    { label: "Register Designer", sublabel: "Step 1" },
    { label: "Design Section", sublabel: "Step 2" },
    { label: "Manage Designs", sublabel: "Step 3" },
];

export default function AddDesigner() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({
        name: "", email: "", age: "", phone: "", password: "", status: "active"
    });

    useEffect(() => {
        const isAdmin = localStorage.getItem("velvetra_admin");
        if (!isAdmin) navigate("/AdminLogin");
    }, [navigate]);

    const { data: designers = [] } = useQuery({
        queryKey: ["designers"],
        queryFn: () => fetchApi('/designers/'),
    });

    const createMutation = useMutation({
        mutationFn: (data) => fetchApi('/designers/', { method: 'POST', body: data }),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["designers"] });
            toast.success(`${result.name} registered successfully!`);
            navigate(`/DesignSection?designerId=${result.id}&designerName=${encodeURIComponent(result.name)}`);
        },
        onError: (error) => {
            toast.error(error.message || "Failed to register designer");
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) {
            toast.error("Please fill in required fields");
            return;
        }
        createMutation.mutate({ ...form, age: form.age ? Number(form.age) : null });
    };

    const handleLogout = () => {
        localStorage.removeItem("velvetra_admin");
        toast.success("Logged out");
        navigate("/Welcome");
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Top Bar */}
            <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-3">
                    <Crown className="w-7 h-7 text-accent" />
                    <span className="font-heading text-xl font-bold text-foreground">VELVETRA</span>
                    <span className="hidden sm:block text-muted-foreground">|</span>
                    <span className="hidden sm:block text-sm text-muted-foreground">Admin Panel</span>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate("/AdminDashboard")}>
                        <Users className="w-4 h-4" /> Dashboard
                    </Button>
                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={handleLogout}>
                        <LogOut className="w-4 h-4" /> Logout
                    </Button>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-4 py-10">
                {/* Step Indicator */}
                <StepIndicator steps={STEPS} currentStep={1} />

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="mb-8 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
                            <UserPlus className="w-8 h-8 text-primary-foreground" />
                        </div>
                        <h1 className="font-heading text-3xl font-bold text-foreground">Register New Designer</h1>
                        <p className="text-muted-foreground mt-2">Add a designer to your VELVETRA team</p>
                    </div>

                    <Card className="border-border/60 shadow-lg">
                        <CardContent className="p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Full Name <span className="text-destructive">*</span></Label>
                                        <Input
                                            placeholder="e.g. Priya Sharma"
                                            value={form.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            required
                                            className="h-12 text-base"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Email Address <span className="text-destructive">*</span></Label>
                                        <Input
                                            type="email"
                                            placeholder="designer@example.com"
                                            value={form.email}
                                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                                            required
                                            className="h-12 text-base"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Age</Label>
                                        <Input
                                            type="number"
                                            placeholder="25"
                                            min={16}
                                            max={80}
                                            value={form.age}
                                            onChange={(e) => setForm({ ...form, age: e.target.value })}
                                            className="h-12 text-base"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Phone Number</Label>
                                        <Input
                                            placeholder="+91 98765 43210"
                                            value={form.phone}
                                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                            className="h-12 text-base"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Status</Label>
                                        <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                                            <SelectTrigger className="h-12">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Password <span className="text-destructive">*</span></Label>
                                        <div className="relative">
                                            <Input
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Create a password"
                                                value={form.password}
                                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                                required
                                                className="h-12 text-base pr-12"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            >
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-border">
                                    <p className="text-sm text-muted-foreground">
                                        After registration, you'll be taken to the Design Section
                                    </p>
                                    <Button
                                        type="submit"
                                        size="lg"
                                        className="gap-2 bg-primary hover:bg-primary/90 px-8"
                                        disabled={createMutation.isPending}
                                    >
                                        {createMutation.isPending ? (
                                            <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                        ) : (
                                            <>Register & Continue <ArrowRight className="w-5 h-5" /></>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Existing Designers Quick List */}
                    {designers.length > 0 && (
                        <div className="mt-8">
                            <p className="text-sm text-muted-foreground mb-4 font-medium">Or continue with an existing designer:</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                {designers.map((d) => (
                                    <button
                                        key={d.id}
                                        onClick={() => navigate(`/DesignSection?designerId=${d.id}&designerName=${encodeURIComponent(d.name)}`)}
                                        className="flex items-center gap-3 p-4 rounded-xl border border-border hover:border-accent/50 hover:bg-secondary/30 transition-all text-left"
                                    >
                                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center font-heading font-bold text-primary">
                                            {d.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-medium text-foreground text-sm">{d.name}</p>
                                            <p className="text-xs text-muted-foreground">{d.email}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}