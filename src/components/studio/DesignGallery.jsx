import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Download, Eye, Sparkles, Upload as UploadIcon } from "lucide-react";

export default function DesignGallery({ images, onRemove, onPreview }) {
    if (!images || images.length === 0) {
        return (
            <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No design images yet. Upload or generate designs above.</p>
            </div>
        );
    }

    const handleDownload = (image) => {
        const link = document.createElement("a");
        link.href = image.url;
        link.download = image.name || "design";
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
                <div key={index} className="group relative rounded-xl overflow-hidden border border-border bg-secondary/30">
                    <div className="aspect-square overflow-hidden">
                        <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                    </div>

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/60 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        <Button size="icon" variant="secondary" className="h-9 w-9" onClick={() => onPreview(image)}>
                            <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="secondary" className="h-9 w-9" onClick={() => handleDownload(image)}>
                            <Download className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="destructive" className="h-9 w-9" onClick={() => onRemove(index)}>
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>

                    {/* Type Badge */}
                    <div className="absolute top-2 left-2">
                        <Badge className={`text-xs border-0 ${image.type === "ai_generated" ? "bg-accent/90 text-accent-foreground" : "bg-primary/90 text-primary-foreground"}`}>
                            {image.type === "ai_generated" ? (
                                <><Sparkles className="w-3 h-3 mr-1" /> AI</>
                            ) : (
                                <><UploadIcon className="w-3 h-3 mr-1" /> Upload</>
                            )}
                        </Badge>
                    </div>

                    {/* Name */}
                    <div className="p-2">
                        <p className="text-xs text-muted-foreground truncate">{image.name}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}