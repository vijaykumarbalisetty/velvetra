import React, { useState, useRef } from "react";
import { fetchApi } from "@/api/apiClient";
import { Button } from "@/components/ui/button";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ImageUploader({ onImageUploaded }) {
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileSelect = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);
        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            const { file_url } = await fetchApi(`/core/upload/`, { method: 'POST', body: formData });
            onImageUploaded({
                url: file_url,
                name: file.name,
                type: "uploaded",
            });
            toast.success(`${file.name} uploaded`);
        }
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.svg,.ai,.psd"
                multiple
                onChange={handleFileSelect}
                className="hidden"
            />
            <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-accent/50 hover:bg-secondary/30 transition-all"
            >
                {uploading ? (
                    <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-8 h-8 text-accent animate-spin" />
                        <p className="text-sm text-muted-foreground">Uploading files...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center">
                            <Upload className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="font-medium text-foreground">Upload Design Files</p>
                            <p className="text-sm text-muted-foreground mt-1">
                                Images, PDF, SVG, AI, PSD — Click or drag files here
                            </p>
                        </div>
                        <Button variant="outline" size="sm" className="mt-2">
                            Browse Files
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}