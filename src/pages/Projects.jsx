import React, { useState } from "react";
import { fetchApi } from "@/api/apiClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Palette, Plus, Trash2, Eye, Image, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const STATUS_COLORS = {
    draft: "bg-secondary text-muted-foreground",
    in_progress: "bg-chart-4/10 text-chart-4",
    completed: "bg-chart-5/10 text-chart-5",
    archived: "bg-muted text-muted-foreground",
};

export default function Projects() {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const queryClient = useQueryClient();

    const { data: projects = [], isLoading } = useQuery({
        queryKey: ["projects"],
        queryFn: () => fetchApi("/projects/"),
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => fetchApi(`/projects/${id}/`, { method: "DELETE" }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            toast.success("Project deleted");
        },
    });

    const filtered = projects.filter(p => {
        const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase()) ||
            p.designer_name?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === "all" || p.status === statusFilter;
        return matchSearch && matchStatus;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-3xl font-bold text-foreground">Projects</h1>
                    <p className="text-muted-foreground mt-1">All fabric design projects</p>
                </div>
                <Link to="/DesignStudio">
                    <Button className="gap-2 bg-primary hover:bg-primary/90">
                        <Plus className="w-4 h-4" /> New Project
                    </Button>
                </Link>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 h-11"
                    />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40 h-11">
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-16">
                    <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                    <Palette className="w-16 h-16 text-muted-foreground/30 mx-auto" />
                    <h3 className="font-heading text-xl mt-4 text-foreground">No projects found</h3>
                    <p className="text-muted-foreground mt-2">Create your first design project</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map((project) => (
                        <Card key={project.id} className="border-border/60 hover:shadow-md transition-all group overflow-hidden">
                            {/* Thumbnail */}
                            <div className="h-40 bg-secondary/50 flex items-center justify-center overflow-hidden">
                                {project.design_images?.length > 0 ? (
                                    <img
                                        src={project.design_images[0].url}
                                        alt={project.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Image className="w-12 h-12 text-muted-foreground/30" />
                                )}
                            </div>

                            <CardContent className="p-5">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-heading text-lg font-semibold text-foreground truncate">{project.name}</h3>
                                        <p className="text-sm text-muted-foreground mt-1">{project.designer_name || "Unassigned"}</p>
                                    </div>
                                    <Badge className={`${STATUS_COLORS[project.status] || STATUS_COLORS.draft} border-0 text-xs`}>
                                        {project.status?.replace("_", " ") || "draft"}
                                    </Badge>
                                </div>

                                {project.description && (
                                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{project.description}</p>
                                )}

                                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground flex-wrap">
                                    {project.category && <Badge variant="outline" className="text-xs">{project.category}</Badge>}
                                    {project.final_approved && (
                                        <Badge className="bg-chart-5/10 text-chart-5 border-0 text-[10px] h-5 gap-1">
                                            <CheckCircle className="w-2.5 h-2.5" /> Approved
                                        </Badge>
                                    )}
                                    {project.design_images?.length > 0 && (
                                        <span>{project.design_images.length} image{project.design_images.length > 1 ? "s" : ""}</span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                                    <Link to={`/ManageDesigns?projectId=${project.id}`} className="flex-1">
                                        <Button size="sm" variant="outline" className="w-full gap-1 text-xs">
                                            <Eye className="w-3 h-3" /> Manage Design
                                        </Button>
                                    </Link>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => deleteMutation.mutate(project.id)}
                                        className="text-muted-foreground hover:text-destructive"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}