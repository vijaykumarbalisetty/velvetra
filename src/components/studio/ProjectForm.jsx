import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save } from "lucide-react";

const CATEGORIES = ["dress", "suit", "saree", "lehenga", "shirt", "blouse", "skirt", "custom"];

export default function ProjectForm({ project, designers, onSave, isSaving }) {
    const [form, setForm] = useState({
        name: project?.name || "",
        description: project?.description || "",
        designer_id: project?.designer_id || "",
        designer_name: project?.designer_name || "",
        category: project?.category || "",
        fabric_type: project?.fabric_type || "",
        notes: project?.notes || "",
        status: project?.status || "draft",
    });

    const handleDesignerChange = (designerId) => {
        const designer = designers?.find(d => d.id === designerId);
        setForm({
            ...form,
            designer_id: designerId,
            designer_name: designer?.name || "",
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(form);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 md:col-span-2">
                    <Label className="text-sm font-medium">Project Name *</Label>
                    <Input
                        placeholder="e.g. Royal Velvet Evening Gown"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                        className="h-11"
                    />
                </div>
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Assign Designer</Label>
                    <Select value={form.designer_id} onValueChange={handleDesignerChange}>
                        <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select designer" />
                        </SelectTrigger>
                        <SelectContent>
                            {designers?.map(d => (
                                <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                        <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                            {CATEGORIES.map(c => (
                                <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Fabric Type</Label>
                    <Input
                        placeholder="e.g. Silk, Cotton, Velvet..."
                        value={form.fabric_type}
                        onChange={(e) => setForm({ ...form, fabric_type: e.target.value })}
                        className="h-11"
                    />
                </div>
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                        <SelectTrigger className="h-11">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label className="text-sm font-medium">Design Description</Label>
                    <Textarea
                        placeholder="Describe the design — fabric patterns, colors, style, embroidery details..."
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        className="min-h-[100px]"
                    />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label className="text-sm font-medium">Additional Notes</Label>
                    <Textarea
                        placeholder="Special requirements, measurements, deadlines..."
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        className="min-h-[80px]"
                    />
                </div>
            </div>

            <Button type="submit" className="gap-2 bg-primary hover:bg-primary/90" disabled={isSaving}>
                {isSaving ? (
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                    <Save className="w-4 h-4" />
                )}
                Save Project
            </Button>
        </form>
    );
}