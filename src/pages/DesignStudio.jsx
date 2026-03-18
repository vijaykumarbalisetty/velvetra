import React, { useState, useEffect } from "react";
import { fetchApi } from "@/api/apiClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, FileText, Upload, Sparkles, Image } from "lucide-react";
import { toast } from "sonner";

import ProjectForm from "../components/studio/ProjectForm";
import ImageUploader from "../components/studio/ImageUploader";
import AIDesignGenerator from "../components/studio/AIDesignGenerator";
import DesignGallery from "../components/studio/DesignGallery";
import ImagePreviewDialog from "../components/studio/ImagePreviewDialoge";

export default function DesignStudio() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get("projectId");
    const designerId = urlParams.get("designerId");
    const designerName = urlParams.get("designerName");

    const [images, setImages] = useState([]);
    const [previewImage, setPreviewImage] = useState(null);
    const [activeTab, setActiveTab] = useState("details");

    const { data: designers = [] } = useQuery({
        queryKey: ["designers"],
        queryFn: () => fetchApi("/designers/"),
    });

    const { data: project, isLoading: loadingProject } = useQuery({
        queryKey: ["project", projectId],
        queryFn: () => fetchApi(`/projects/?id=${projectId}`),
        enabled: !!projectId,
    });

    useEffect(() => {
        if (project && project.length > 0) {
            setImages(project[0].design_images || []);
        }
    }, [project]);

    const createMutation = useMutation({
        mutationFn: (data) => fetchApi("/projects/", { method: "POST", body: data }),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            toast.success("Project created!");
            navigate(`/DesignStudio?projectId=${result.id}`);
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => fetchApi(`/projects/${id}/`, { method: "PATCH", body: data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["projects"] });
            queryClient.invalidateQueries({ queryKey: ["project", projectId] });
            toast.success("Project saved!");
        },
        onError: (error) => {
            toast.error(error.message || "Failed to save project");
        }
    });

    const currentProject = project && project.length > 0 ? project[0] : null;

    const handleSaveProject = (formData) => {
        const data = {
            ...formData,
            design_images: images,
            designer_id: formData.designer_id || designerId || "",
            designer_name: formData.designer_name || designerName || "",
        };

        if (currentProject) {
            updateMutation.mutate({ id: currentProject.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    const handleImageUploaded = (image) => {
        const newImages = [...images, image];
        setImages(newImages);
        if (currentProject) {
            updateMutation.mutate({ id: currentProject.id, data: { design_images: newImages } });
        }
    };

    const handleRemoveImage = (index) => {
        const newImages = images.filter((_, i) => i !== index);
        setImages(newImages);
        if (currentProject) {
            updateMutation.mutate({ id: currentProject.id, data: { design_images: newImages } });
        }
    };

    if (loadingProject && projectId) {
        return (
            <div className="flex justify-center py-16">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                    <h1 className="font-heading text-3xl font-bold text-foreground">
                        {currentProject ? currentProject.name : "New Design Project"}
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        {currentProject ? "Edit and manage your design project" : "Create a new fabric design project"}
                    </p>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="bg-secondary">
                    <TabsTrigger value="details" className="gap-2">
                        <FileText className="w-4 h-4" /> Details
                    </TabsTrigger>
                    <TabsTrigger value="upload" className="gap-2">
                        <Upload className="w-4 h-4" /> Upload
                    </TabsTrigger>
                    <TabsTrigger value="ai" className="gap-2">
                        <Sparkles className="w-4 h-4" /> AI Generate
                    </TabsTrigger>
                    <TabsTrigger value="gallery" className="gap-2">
                        <Image className="w-4 h-4" /> Gallery ({images.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="details">
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="font-heading text-xl">Project Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ProjectForm
                                project={currentProject}
                                designers={designers}
                                onSave={handleSaveProject}
                                isSaving={createMutation.isPending || updateMutation.isPending}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="upload">
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="font-heading text-xl">Upload Design Files</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ImageUploader onImageUploaded={handleImageUploaded} />
                            {images.filter(i => i.type === "uploaded").length > 0 && (
                                <div className="mt-6">
                                    <h3 className="font-medium text-foreground mb-3">Uploaded Files</h3>
                                    <DesignGallery
                                        images={images.filter(i => i.type === "uploaded")}
                                        onRemove={(i) => {
                                            const uploadedImages = images.filter(img => img.type === "uploaded");
                                            const removeUrl = uploadedImages[i]?.url;
                                            handleRemoveImage(images.findIndex(img => img.url === removeUrl));
                                        }}
                                        onPreview={setPreviewImage}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="ai">
                    <Card className="border-border/60">
                        <CardHeader>
                            <CardTitle className="font-heading text-xl">AI Design Generator</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <AIDesignGenerator
                                projectDescription={currentProject?.description}
                                onImageGenerated={handleImageUploaded}
                            />
                            {images.filter(i => i.type === "ai_generated").length > 0 && (
                                <div className="mt-6">
                                    <h3 className="font-medium text-foreground mb-3">AI Generated Designs</h3>
                                    <DesignGallery
                                        images={images.filter(i => i.type === "ai_generated")}
                                        onRemove={(i) => {
                                            const aiImages = images.filter(img => img.type === "ai_generated");
                                            const removeUrl = aiImages[i]?.url;
                                            handleRemoveImage(images.findIndex(img => img.url === removeUrl));
                                        }}
                                        onPreview={setPreviewImage}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="gallery">
                    <Card className="border-border/60">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="font-heading text-xl">All Design Images</CardTitle>
                            {images.length > 0 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        if (currentProject) {
                                            updateMutation.mutate({ id: currentProject.id, data: { design_images: images } });
                                        }
                                    }}
                                    className="gap-2"
                                >
                                    <Save className="w-4 h-4" /> Save All
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent>
                            <DesignGallery
                                images={images}
                                onRemove={handleRemoveImage}
                                onPreview={setPreviewImage}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <ImagePreviewDialog
                image={previewImage}
                open={!!previewImage}
                onClose={() => setPreviewImage(null)}
            />
        </div>
    );
}