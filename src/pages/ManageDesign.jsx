import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { fetchApi } from "@/api/apiClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
    Crown, Eye, Download, Trash2, Plus, Sparkles, Upload, Loader2, CheckCircle,
    XCircle, ArrowLeft, Save, X, Image as ImageIcon, FolderOpen, LogOut, Users, Check, AlertTriangle, FileDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import StepIndicator from "../components/StepIndicator";

const STEPS = [
    { label: "Register Designer", sublabel: "Step 1" },
    { label: "Design Section", sublabel: "Step 2" },
    { label: "Manage Designs", sublabel: "Step 3" },
];

const STATUS_MAP = {
    draft: { label: "Draft", color: "bg-muted text-muted-foreground" },
    in_progress: { label: "In Progress", color: "bg-chart-4/10 text-chart-4" },
    completed: { label: "Completed", color: "bg-chart-5/10 text-chart-5" },
    archived: { label: "Archived", color: "bg-secondary text-muted-foreground" },
};

export default function ManageDesigns() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get("projectId");
    const fileInputRef = useRef(null);

    const [images, setImages] = useState([]);
    const [hasChanges, setHasChanges] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [aiPrompt, setAiPrompt] = useState("");
    const [generatingAI, setGeneratingAI] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [showAddPanel, setShowAddPanel] = useState(false);
    const [addMode, setAddMode] = useState("upload"); // "upload" | "ai"
    const [showFinalizeDialog, setShowFinalizeDialog] = useState(false);

    useEffect(() => {
        const isAdmin = localStorage.getItem("velvetra_admin");
        if (!isAdmin) navigate("/AdminLogin");
        if (!projectId) navigate("/Projects");
    }, [navigate, projectId]);

    const { data: projectData, isLoading } = useQuery({
        queryKey: ["project", projectId],
        queryFn: () => fetchApi(`/projects/?id=${projectId}`),
        enabled: !!projectId,
    });

    const project = projectData?.[0];

    useEffect(() => {
        if (project) {
            setImages(project.design_images || []);
            setHasChanges(false);
        }
    }, [project]);

    const updateMutation = useMutation({
        mutationFn: (data) => fetchApi(`/projects/${projectId}/`, { method: "PATCH", body: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["project", projectId] });
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            setHasChanges(false);
            toast.success("Project saved!");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => fetchApi(`/projects/${projectId}/`, { method: "DELETE" }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            toast.success("Project deleted");
            navigate("/Projects");
        },
    });

    const handleSave = () => {
        updateMutation.mutate({ design_images: images });
    };

    const handleCancel = () => {
        setImages(project?.design_images || []);
        setHasChanges(false);
        toast.info("Changes discarded");
    };

    const handleRemoveImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
        setHasChanges(true);
    };

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        setUploading(true);
        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            const { file_url } = await fetchApi(`/core/upload/`, { method: 'POST', body: formData });
            setImages(prev => [...prev, { url: file_url, name: file.name, type: "uploaded" }]);
        }
        setHasChanges(true);
        setUploading(false);
        toast.success("Files uploaded");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleGenerateAI = async () => {
        const promptText = aiPrompt || project?.description;
        if (!promptText) { toast.error("Enter a prompt"); return; }
        setGeneratingAI(true);
        const fullPrompt = `Professional fashion design illustration: ${promptText}. Photorealistic, luxury garment, detailed fabric texture, elegant studio presentation, white background.`;
        const result = await fetchApi(`/core/generate/`, { method: 'POST', body: { prompt: fullPrompt } });
        setImages(prev => [...prev, {
            url: result.url,
            name: `AI: ${promptText.substring(0, 35)}...`,
            type: "ai_generated"
        }]);
        setHasChanges(true);
        setGeneratingAI(false);
        toast.success("AI design generated!");
        setAiPrompt("");
    };

    const handleDownloadImage = (image) => {
        const a = document.createElement("a");
        a.href = image.url;
        a.download = image.name || "design";
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleDownloadAll = () => {
        images.forEach((img, i) => {
            setTimeout(() => handleDownloadImage(img), i * 500);
        });
        toast.success(`Downloading ${images.length} files...`);
    };

    const handleFinalize = async (action) => {
        const updates = {
            design_images: images,
            status: action === "develop" ? "completed" : "archived",
            final_approved: action === "develop",
        };
        await updateMutation.mutateAsync(updates);
        setShowFinalizeDialog(false);
        const message = action === "develop" ? "Project approved for development!" : "Project archived";
        toast.success(message);
        
        // Redirect to Projects list so user can see it's updated
        if (action === "develop") {
            setTimeout(() => navigate("/Projects"), 1500);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("velvetra_admin");
        toast.success("Logged out");
        navigate("/Welcome");
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Top Bar */}
            <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-3">
                    <Crown className="w-7 h-7 text-accent" />
                    <span className="font-heading text-xl font-bold text-foreground">VELVETRA</span>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate("/AdminDashboard")}>
                        <Users className="w-4 h-4" /> Dashboard
                    </Button>
                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={() => navigate("/Projects")}>
                        <FolderOpen className="w-4 h-4" /> Projects
                    </Button>
                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={handleLogout}>
                        <LogOut className="w-4 h-4" /> Logout
                    </Button>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-4 py-10">
                <StepIndicator steps={STEPS} currentStep={3} />

                {/* Page Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div>
                            <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">{project?.name}</h1>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="text-sm text-muted-foreground">{project?.designer_name}</span>
                                {project?.category && <Badge variant="outline" className="text-xs">{project.category}</Badge>}
                                {project?.fabric_type && <Badge variant="outline" className="text-xs">{project.fabric_type}</Badge>}
                                <Badge className={`${STATUS_MAP[project?.status]?.color || STATUS_MAP.draft.color} border-0 text-xs`}>
                                    {STATUS_MAP[project?.status]?.label || "Draft"}
                                </Badge>
                                {project?.final_approved && (
                                    <Badge className="bg-chart-5/10 text-chart-5 border-0 text-xs gap-1">
                                        <Check className="w-3 h-3" /> Approved
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap justify-end">
                        {hasChanges && (
                            <>
                                <Button variant="outline" size="sm" onClick={handleCancel} className="gap-1 text-muted-foreground">
                                    <XCircle className="w-4 h-4" /> Cancel
                                </Button>
                                <Button size="sm" onClick={handleSave} className="gap-1 bg-primary hover:bg-primary/90" disabled={updateMutation.isPending}>
                                    {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    Save Changes
                                </Button>
                            </>
                        )}
                        {images.length > 0 && (
                            <Button variant="outline" size="sm" onClick={handleDownloadAll} className="gap-1">
                                <FileDown className="w-4 h-4" /> Download All
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFinalizeDialog(true)}
                            className="gap-1 border-accent/50 text-accent hover:bg-accent hover:text-accent-foreground"
                        >
                            <CheckCircle className="w-4 h-4" /> Finalize
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteMutation.mutate()}
                            className="gap-1 text-destructive hover:bg-destructive/10"
                        >
                            <Trash2 className="w-4 h-4" /> Delete Project
                        </Button>
                    </div>
                </div>

                {/* Project Description */}
                {project?.description && (
                    <Card className="border-border/60 mb-6">
                        <CardContent className="p-5">
                            <p className="text-sm text-muted-foreground font-medium mb-1">Design Description</p>
                            <p className="text-foreground">{project.description}</p>
                            {project?.notes && (
                                <p className="text-sm text-muted-foreground mt-3 pt-3 border-t border-border">{project.notes}</p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Unsaved Changes Banner */}
                <AnimatePresence>
                    {hasChanges && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-4"
                        >
                            <div className="flex items-center justify-between bg-accent/10 border border-accent/30 rounded-xl px-5 py-3">
                                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                    <AlertTriangle className="w-4 h-4 text-accent" />
                                    You have unsaved changes
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="ghost" size="sm" onClick={handleCancel}>Discard</Button>
                                    <Button size="sm" onClick={handleSave} className="bg-primary hover:bg-primary/90" disabled={updateMutation.isPending}>
                                        Save Now
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Design Gallery */}
                <Card className="border-border/60 shadow-sm">
                    <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="font-heading text-xl text-foreground">
                                Design Gallery
                                <span className="ml-2 text-sm font-normal text-muted-foreground">({images.length} files)</span>
                            </CardTitle>
                            <Button
                                onClick={() => setShowAddPanel(!showAddPanel)}
                                size="sm"
                                variant={showAddPanel ? "secondary" : "outline"}
                                className="gap-2"
                            >
                                {showAddPanel ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                {showAddPanel ? "Close" : "Add Designs"}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-5">
                        {/* Add Panel */}
                        <AnimatePresence>
                            {showAddPanel && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="border border-border rounded-xl p-5 bg-secondary/20 space-y-4">
                                        <div className="flex gap-2 bg-background p-1 rounded-lg border border-border">
                                            {[
                                                { id: "upload", label: "Upload Files", icon: Upload },
                                                { id: "ai", label: "AI Generate", icon: Sparkles },
                                            ].map((tab) => (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => setAddMode(tab.id)}
                                                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${addMode === tab.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                                                        }`}
                                                >
                                                    <tab.icon className="w-4 h-4" />
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>

                                        {addMode === "upload" && (
                                            <div>
                                                <input ref={fileInputRef} type="file" accept="image/*,.pdf,.svg,.ai,.psd" multiple onChange={handleFileUpload} className="hidden" />
                                                <div
                                                    onClick={() => !uploading && fileInputRef.current?.click()}
                                                    className="border-2 border-dashed border-border hover:border-accent/50 rounded-xl p-8 text-center cursor-pointer hover:bg-background transition-all"
                                                >
                                                    {uploading ? (
                                                        <div className="flex flex-col items-center gap-2">
                                                            <Loader2 className="w-8 h-8 text-accent animate-spin" />
                                                            <p className="text-sm text-muted-foreground">Uploading...</p>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-2">
                                                            <Upload className="w-8 h-8 text-muted-foreground" />
                                                            <p className="font-medium text-foreground text-sm">Click to upload files</p>
                                                            <p className="text-xs text-muted-foreground">JPG, PNG, PDF, SVG, AI, PSD</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {addMode === "ai" && (
                                            <div className="space-y-3">
                                                <Label className="text-sm font-semibold">AI Prompt</Label>
                                                <Textarea
                                                    placeholder="Describe the design to generate..."
                                                    value={aiPrompt}
                                                    onChange={(e) => setAiPrompt(e.target.value)}
                                                    className="min-h-[100px]"
                                                />
                                                <Button
                                                    onClick={handleGenerateAI}
                                                    disabled={generatingAI}
                                                    className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90 w-full h-11"
                                                >
                                                    {generatingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                                    {generatingAI ? "Generating..." : "Generate AI Design"}
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Images Grid */}
                        {images.length === 0 ? (
                            <div className="text-center py-16">
                                <ImageIcon className="w-16 h-16 text-muted-foreground/20 mx-auto" />
                                <p className="text-muted-foreground mt-4 font-medium">No design files yet</p>
                                <p className="text-sm text-muted-foreground mt-1">Click "Add Designs" to upload or generate designs</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {images.map((img, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="group relative rounded-xl overflow-hidden border border-border bg-secondary/20 aspect-square"
                                    >
                                        <img src={img.url} alt={img.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />

                                        {/* Hover Overlay */}
                                        <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/65 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                                            <button
                                                onClick={() => setPreviewImage(img)}
                                                className="w-9 h-9 rounded-full bg-card flex items-center justify-center hover:bg-secondary transition-colors"
                                                title="Preview"
                                            >
                                                <Eye className="w-4 h-4 text-foreground" />
                                            </button>
                                            <button
                                                onClick={() => handleDownloadImage(img)}
                                                className="w-9 h-9 rounded-full bg-card flex items-center justify-center hover:bg-secondary transition-colors"
                                                title="Download"
                                            >
                                                <Download className="w-4 h-4 text-foreground" />
                                            </button>
                                            <button
                                                onClick={() => handleRemoveImage(index)}
                                                className="w-9 h-9 rounded-full bg-destructive flex items-center justify-center hover:bg-destructive/80 transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4 text-destructive-foreground" />
                                            </button>
                                        </div>

                                        {/* Type Badge */}
                                        <div className="absolute top-2 left-2">
                                            <Badge className={`text-xs border-0 py-0 px-2 ${img.type === "ai_generated" ? "bg-accent/90 text-accent-foreground" : "bg-primary/90 text-primary-foreground"}`}>
                                                {img.type === "ai_generated" ? "AI" : "File"}
                                            </Badge>
                                        </div>

                                        {/* File name */}
                                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-foreground/80 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <p className="text-xs text-primary-foreground truncate">{img.name}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Image Preview Dialog */}
            <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
                <DialogContent className="max-w-4xl p-0 overflow-hidden bg-foreground/95">
                    {previewImage && (
                        <div className="relative">
                            <img
                                src={previewImage.url}
                                alt={previewImage.name}
                                className="w-full max-h-[85vh] object-contain"
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-foreground/90 to-transparent px-6 py-4 flex items-end justify-between">
                                <div>
                                    <p className="text-primary-foreground font-semibold">{previewImage.name}</p>
                                    <Badge className={`mt-1 text-xs border-0 ${previewImage.type === "ai_generated" ? "bg-accent/90 text-accent-foreground" : "bg-primary/70 text-primary-foreground"}`}>
                                        {previewImage.type === "ai_generated" ? "AI Generated" : "Uploaded"}
                                    </Badge>
                                </div>
                                <Button
                                    onClick={() => handleDownloadImage(previewImage)}
                                    variant="secondary"
                                    size="sm"
                                    className="gap-2"
                                >
                                    <Download className="w-4 h-4" /> Download
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Finalize Dialog */}
            <Dialog open={showFinalizeDialog} onOpenChange={setShowFinalizeDialog}>
                <DialogContent className="max-w-md">
                    <div className="p-2 space-y-5">
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-8 h-8 text-accent" />
                            </div>
                            <h2 className="font-heading text-2xl font-bold text-foreground">Finalize Project</h2>
                            <p className="text-muted-foreground mt-2">
                                Choose what to do with <span className="font-medium text-foreground">"{project?.name}"</span>
                            </p>
                        </div>

                        <div className="grid gap-3">
                            <button
                                onClick={() => handleFinalize("develop")}
                                className="flex items-start gap-4 p-5 rounded-xl border-2 border-chart-5/40 hover:border-chart-5 hover:bg-chart-5/5 transition-all text-left group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-chart-5/10 flex items-center justify-center flex-shrink-0 group-hover:bg-chart-5/20 transition-colors">
                                    <CheckCircle className="w-6 h-6 text-chart-5" />
                                </div>
                                <div>
                                    <p className="font-semibold text-foreground">Approve for Development</p>
                                    <p className="text-sm text-muted-foreground mt-1">Mark this project as completed and ready to develop into actual garments</p>
                                </div>
                            </button>

                            <button
                                onClick={() => handleFinalize("archive")}
                                className="flex items-start gap-4 p-5 rounded-xl border-2 border-border hover:border-muted-foreground/40 hover:bg-secondary/30 transition-all text-left group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0 group-hover:bg-muted transition-colors">
                                    <FolderOpen className="w-6 h-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="font-semibold text-foreground">Archive & Keep</p>
                                    <p className="text-sm text-muted-foreground mt-1">Save the parent project as-is for future reference without development</p>
                                </div>
                            </button>
                        </div>

                        <Button variant="ghost" className="w-full" onClick={() => setShowFinalizeDialog(false)}>
                            Continue Editing
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}