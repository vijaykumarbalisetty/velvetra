import React, { useState } from "react";
import { fetchApi } from "@/api/apiClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Search, Users } from "lucide-react";
import { toast } from "sonner";
import DesignerForm from "../components/designers/DesignerForm";
import DesignerCard from "../components/designers/DesignerCard";

export default function Designers() {
    const [showForm, setShowForm] = useState(false);
    const [editingDesigner, setEditingDesigner] = useState(null);
    const [search, setSearch] = useState("");
    const queryClient = useQueryClient();

    const { data: designers = [], isLoading } = useQuery({
        queryKey: ["designers"],
        queryFn: () => fetchApi("/designers/"),
    });

    const { data: projects = [] } = useQuery({
        queryKey: ["projects"],
        queryFn: () => fetchApi("/projects/"),
    });

    const createMutation = useMutation({
        mutationFn: (data) => fetchApi("/designers/", { method: "POST", body: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["designers"] });
            toast.success("Designer registered successfully!");
            setShowForm(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => fetchApi(`/designers/${id}/`, { method: "PUT", body: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["designers"] });
            toast.success("Designer updated successfully!");
            setShowForm(false);
            setEditingDesigner(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => fetchApi(`/designers/${id}/`, { method: "DELETE" }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["designers"] });
            toast.success("Designer removed");
        },
    });

    const handleSubmit = (data) => {
        if (editingDesigner) {
            updateMutation.mutate({ id: editingDesigner.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleEdit = (designer) => {
        setEditingDesigner(designer);
        setShowForm(true);
    };

    const getProjectCount = (designerId) => projects.filter(p => p.designer_id === designerId).length;

    const filtered = designers.filter(d =>
        d.name?.toLowerCase().includes(search.toLowerCase()) ||
        d.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-3xl font-bold text-foreground">Designers</h1>
                    <p className="text-muted-foreground mt-1">Manage all registered designers</p>
                </div>
                <Button
                    onClick={() => { setEditingDesigner(null); setShowForm(true); }}
                    className="gap-2 bg-primary hover:bg-primary/90"
                >
                    <Plus className="w-4 h-4" /> Add Designer
                </Button>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Search designers..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 h-11"
                />
            </div>

            {isLoading ? (
                <div className="flex justify-center py-16">
                    <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16">
                    <Users className="w-16 h-16 text-muted-foreground/30 mx-auto" />
                    <h3 className="font-heading text-xl mt-4 text-foreground">No designers found</h3>
                    <p className="text-muted-foreground mt-2">Register your first designer to get started</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map((designer) => (
                        <DesignerCard
                            key={designer.id}
                            designer={designer}
                            projectCount={getProjectCount(designer.id)}
                            onEdit={handleEdit}
                            onDelete={(id) => deleteMutation.mutate(id)}
                        />
                    ))}
                </div>
            )}

            <Dialog open={showForm} onOpenChange={(open) => { setShowForm(open); if (!open) setEditingDesigner(null); }}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="font-heading text-2xl">
                            {editingDesigner ? "Edit Designer" : "Register New Designer"}
                        </DialogTitle>
                    </DialogHeader>
                    <DesignerForm
                        designer={editingDesigner}
                        onSubmit={handleSubmit}
                        onCancel={() => { setShowForm(false); setEditingDesigner(null); }}
                        isLoading={createMutation.isPending || updateMutation.isPending}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}