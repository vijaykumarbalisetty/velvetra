import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchApi } from "@/api/apiClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Crown, Upload, Sparkles, ArrowRight, X, FileImage, Loader2, LogOut, Users, FolderOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import StepIndicator from "../components/StepIndicator";
import { Badge } from "@/components/ui/badge";

const STEPS = [
    { label: "Register Designer", sublabel: "Step 1" },
    { label: "Design Section", sublabel: "Step 2" },
    { label: "Manage Designs", sublabel: "Step 3" },
];

const CATEGORIES = ["dress", "suit", "saree", "lehenga", "shirt", "blouse", "skirt", "custom"];

export default function DesignSection() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const designerId = urlParams.get("designerId") || "";
    const designerName = decodeURIComponent(urlParams.get("designerName") || "Designer");

    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [generatingAI, setGeneratingAI] = useState(false);
    const [uploadedImages, setUploadedImages] = useState([]);
    const [aiPrompt, setAiPrompt] = useState("");
    const [form, setForm] = useState({
        name: "", description: "", category: "", fabric_type: "", notes: ""
    });
    const [activeUploadTab, setActiveUploadTab] = useState("upload"); // "upload" | "ai"

    useEffect(() => {
        const isAdmin = localStorage.getItem("velvetra_admin");
        if (!isAdmin) navigate("/AdminLogin");
    }, [navigate]);

    const createMutation = useMutation({
        mutationFn: (data) => fetchApi('/projects/', { method: 'POST', body: data }),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            toast.success("Project created! Moving to Manage Designs...");
            navigate(`/ManageDesigns?projectId=${result.id}`);
        },
        onError: (error) => {
            toast.error(error.message || "Failed to create project");
        }
    });

    const handleFileSelect = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        setUploading(true);
        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            const { file_url } = await fetchApi('/core/upload/', { method: 'POST', body: formData });
            setUploadedImages(prev => [...prev, { url: file_url, name: file.name, type: "uploaded" }]);
            toast.success(`${file.name} uploaded`);
        }
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleGenerateAI = async () => {
        const descText = aiPrompt || form.description;
        if (!descText.trim()) {
            toast.error("Enter a description or AI prompt first");
            return;
        }
        setGeneratingAI(true);
        const fullPrompt = `High-quality professional fashion design: ${descText}. Photorealistic garment/fabric illustration, elegant studio presentation, luxury fashion photography style, detailed fabric texture visible, white background.`;
        const result = await fetchApi('/core/generate/', { method: 'POST', body: { prompt: fullPrompt } });
        setUploadedImages(prev => [...prev, {
            url: result.url,
            name: `AI: ${descText.substring(0, 40)}...`,
            type: "ai_generated"
        }]);
        toast.success("AI design generated!");
        setGeneratingAI(false);
    };

    const handleRemoveImage = (index) => {
        setUploadedImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSaveProject = () => {
        if (!form.name.trim()) {
            toast.error("Please enter a project name");
            return;
        }
        createMutation.mutate({
            name: form.name,
            description: form.description,
            category: form.category,
            fabric_type: form.fabric_type,
            notes: form.notes,
            designer_id: designerId,
            designer_name: designerName,
            design_images: uploadedImages,
            status: "in_progress",
        });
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

            <div className="max-w-4xl mx-auto px-4 py-10">
                <StepIndicator steps={STEPS} currentStep={2} />

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    {/* Designer Badge */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-heading font-bold text-primary text-lg">
                            {designerName?.charAt(0)}
                        </div>
                        <div>
                            <p className="font-semibold text-foreground">{designerName}</p>
                            <p className="text-sm text-muted-foreground">Creating new design project</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        {/* Left: Project Details */}
                        <div className="lg:col-span-2 space-y-4">
                            <Card className="border-border/60 shadow-sm">
                                <CardContent className="p-6 space-y-5">
                                    <h2 className="font-heading text-xl font-semibold text-foreground">Project Details</h2>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Project Name <span className="text-destructive">*</span></Label>
                                        <Input
                                            placeholder="e.g. Royal Velvet Gown"
                                            value={form.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            className="h-11"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Category</Label>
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
                                        <Label className="text-sm font-semibold">Fabric Type</Label>
                                        <Input
                                            placeholder="e.g. Silk, Cotton, Velvet..."
                                            value={form.fabric_type}
                                            onChange={(e) => setForm({ ...form, fabric_type: e.target.value })}
                                            className="h-11"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Design Description</Label>
                                        <Textarea
                                            placeholder="Describe the design in detail — colors, patterns, style, embroidery, silhouette..."
                                            value={form.description}
                                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                                            className="min-h-[100px]"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">Additional Notes</Label>
                                        <Textarea
                                            placeholder="Measurements, client requirements, deadline..."
                                            value={form.notes}
                                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                            className="min-h-[70px]"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right: Upload & AI */}
                        <div className="lg:col-span-3 space-y-4">
                            <Card className="border-border/60 shadow-sm">
                                <CardContent className="p-6">
                                    <h2 className="font-heading text-xl font-semibold text-foreground mb-5">Design Assets</h2>

                                    {/* Upload Tabs */}
                                    <div className="flex gap-2 mb-5 bg-secondary/50 p-1 rounded-lg">
                                        {[
                                            { id: "upload", label: "Upload Files", icon: Upload },
                                            { id: "ai", label: "AI Generate", icon: Sparkles },
                                        ].map((tab) => (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveUploadTab(tab.id)}
                                                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${activeUploadTab === tab.id
                                                    ? "bg-card shadow-sm text-foreground"
                                                    : "text-muted-foreground hover:text-foreground"
                                                    }`}
                                            >
                                                <tab.icon className="w-4 h-4" />
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Upload Panel */}
                                    {activeUploadTab === "upload" && (
                                        <div>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*,.pdf,.svg,.ai,.psd,.png,.jpg,.jpeg,.webp"
                                                multiple
                                                onChange={handleFileSelect}
                                                className="hidden"
                                            />
                                            <div
                                                onClick={() => !uploading && fileInputRef.current?.click()}
                                                className="border-2 border-dashed border-border hover:border-accent/50 rounded-xl p-10 text-center cursor-pointer hover:bg-secondary/20 transition-all"
                                            >
                                                {uploading ? (
                                                    <div className="flex flex-col items-center gap-3">
                                                        <Loader2 className="w-10 h-10 text-accent animate-spin" />
                                                        <p className="font-medium text-foreground">Uploading...</p>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-3">
                                                        <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center">
                                                            <Upload className="w-7 h-7 text-muted-foreground" />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-foreground">Drop files here or click to browse</p>
                                                            <p className="text-sm text-muted-foreground mt-1">JPG, PNG, PDF, SVG, AI, PSD — any design file</p>
                                                        </div>
                                                        <Button variant="outline" size="sm" type="button">Choose Files</Button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* AI Generate Panel */}
                                    {activeUploadTab === "ai" && (
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label className="text-sm font-semibold">AI Design Prompt</Label>
                                                <Textarea
                                                    placeholder="Describe what you want to generate... e.g. 'A deep burgundy silk saree with golden zari border, intricate paisley motifs, and shimmering thread work'"
                                                    value={aiPrompt}
                                                    onChange={(e) => setAiPrompt(e.target.value)}
                                                    className="min-h-[120px]"
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    Leave empty to use the project description above
                                                </p>
                                            </div>
                                            <Button
                                                onClick={handleGenerateAI}
                                                disabled={generatingAI}
                                                className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90 h-12"
                                            >
                                                {generatingAI ? (
                                                    <><Loader2 className="w-4 h-4 animate-spin" /> Generating Design...</>
                                                ) : (
                                                    <><Sparkles className="w-4 h-4" /> Generate AI Design</>
                                                )}
                                            </Button>
                                        </div>
                                    )}

                                    {/* Uploaded Images Preview */}
                                    <AnimatePresence>
                                        {uploadedImages.length > 0 && (
                                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                                                <p className="text-sm font-semibold text-foreground mb-3">
                                                    {uploadedImages.length} design{uploadedImages.length > 1 ? "s" : ""} ready
                                                </p>
                                                <div className="grid grid-cols-3 gap-3">
                                                    {uploadedImages.map((img, i) => (
                                                        <div key={i} className="relative group rounded-xl overflow-hidden aspect-square border border-border bg-secondary/30">
                                                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                                                            <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/50 transition-all" />
                                                            <button
                                                                onClick={() => handleRemoveImage(i)}
                                                                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                            <div className="absolute bottom-1 left-1">
                                                                <Badge className={`text-xs border-0 py-0 ${img.type === "ai_generated" ? "bg-accent/90 text-accent-foreground" : "bg-primary/90 text-primary-foreground"}`}>
                                                                    {img.type === "ai_generated" ? "AI" : "File"}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </CardContent>
                            </Card>

                            {/* Save & Continue */}
                            <Card className="border-accent/30 bg-accent/5 shadow-sm">
                                <CardContent className="p-5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-semibold text-foreground">Ready to save?</p>
                                            <p className="text-sm text-muted-foreground">
                                                {uploadedImages.length > 0
                                                    ? `${uploadedImages.length} design file${uploadedImages.length > 1 ? "s" : ""} attached`
                                                    : "You can add designs later in Manage Designs"}
                                            </p>
                                        </div>
                                        <Button
                                            onClick={handleSaveProject}
                                            size="lg"
                                            className="gap-2 bg-primary hover:bg-primary/90 px-6"
                                            disabled={createMutation.isPending}
                                        >
                                            {createMutation.isPending ? (
                                                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                            ) : (
                                                <>Save & Continue <ArrowRight className="w-5 h-5" /></>
                                            )}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}