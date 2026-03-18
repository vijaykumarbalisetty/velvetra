import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, X } from "lucide-react";

export default function ImagePreviewDialog({ image, open, onClose }) {
    if (!image) return null;

    const handleDownload = () => {
        const link = document.createElement("a");
        link.href = image.url;
        link.download = image.name || "design";
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl p-0 overflow-hidden">
                <div className="relative">
                    <img
                        src={image.url}
                        alt={image.name}
                        className="w-full max-h-[80vh] object-contain bg-foreground/5"
                    />
                    <div className="absolute top-4 right-4 flex gap-2">
                        <Button size="icon" variant="secondary" onClick={handleDownload} className="h-9 w-9 shadow-lg">
                            <Download className="w-4 h-4" />
                        </Button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-foreground/80 to-transparent p-6">
                        <p className="text-primary-foreground font-medium">{image.name}</p>
                        <p className="text-primary-foreground/70 text-sm">{image.type === "ai_generated" ? "AI Generated" : "Uploaded"}</p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}