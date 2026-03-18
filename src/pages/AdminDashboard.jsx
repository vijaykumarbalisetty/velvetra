import React from "react";
import { Link } from "react-router-dom";
import { fetchApi } from "@/api/apiClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Palette, CheckCircle, Clock, Plus, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminDashboard() {
    const { data: designers = [] } = useQuery({
        queryKey: ["designers"],
        queryFn: () => fetchApi('/designers/'),
    });

    const { data: projects = [] } = useQuery({
        queryKey: ["projects"],
        queryFn: () => fetchApi('/projects/'),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => fetchApi(`/projects/${id}/`, { method: "PATCH", body: data }),
    });

    const stats = [
        { label: "Total Designers", value: designers.length, icon: Users, color: "text-chart-1" },
        { label: "Total Projects", value: projects.length, icon: Palette, color: "text-chart-2" },
        { label: "Completed", value: projects.filter(p => p.status === "completed").length, icon: CheckCircle, color: "text-chart-5" },
        { label: "In Progress", value: projects.filter(p => p.status === "in_progress").length, icon: Clock, color: "text-chart-4" },
    ];

    const recentProjects = projects.slice(0, 5);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">Welcome back to VELVETRA admin panel</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/AddDesigner">
                        <Button className="gap-2 bg-primary hover:bg-primary/90">
                            <Plus className="w-4 h-4" /> Add Designer
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Card className="border-border/60">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                        <p className="text-3xl font-bold mt-1 text-foreground">{stat.value}</p>
                                    </div>
                                    <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                                        <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Recent Projects & Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-border/60">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="font-heading text-xl">Recent Projects</CardTitle>
                        <Link to="/Projects">
                            <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                                View All <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {recentProjects.length === 0 ? (
                            <p className="text-muted-foreground text-sm text-center py-8">No projects yet</p>
                        ) : (
                            <div className="space-y-3">
                                {recentProjects.map((project) => (
                                    <Link key={project.id} to={`/ManageDesigns?projectId=${project.id}`}>
                                        <div className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer">
                                            <div>
                                                <p className="font-medium text-foreground">{project.name}</p>
                                                <p className="text-xs text-muted-foreground">{project.designer_name || "Unassigned"}</p>
                                            </div>
                                            <span className={`text-xs px-2 py-1 rounded-full ${project.status === "completed" ? "bg-chart-5/10 text-chart-5" :
                                                project.status === "in_progress" ? "bg-chart-4/10 text-chart-4" :
                                                    "bg-secondary text-muted-foreground"
                                                }`}>
                                                {project.status?.replace("_", " ") || "draft"}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="border-border/60">
                    <CardHeader>
                        <CardTitle className="font-heading text-xl">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Link to="/AddDesigner" className="block">
                            <div className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-accent/50 hover:bg-secondary/30 transition-all cursor-pointer">
                                <div className="w-10 h-10 rounded-lg bg-chart-1/10 flex items-center justify-center">
                                    <Users className="w-5 h-5 text-chart-1" />
                                </div>
                                <div>
                                    <p className="font-medium text-foreground">Register Designer</p>
                                    <p className="text-xs text-muted-foreground">Add a new designer (Step 1)</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/Projects" className="block">
                            <div className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-accent/50 hover:bg-secondary/30 transition-all cursor-pointer">
                                <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
                                    <Palette className="w-5 h-5 text-chart-2" />
                                </div>
                                <div>
                                    <p className="font-medium text-foreground">Browse Projects</p>
                                    <p className="text-xs text-muted-foreground">View all design projects</p>
                                </div>
                            </div>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}