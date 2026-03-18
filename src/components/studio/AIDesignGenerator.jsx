import React, { useState } from "react";
import { fetchApi } from "@/api/apiClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AIDesignGenerator({ projectDescription, onImageGenerated }) {
    const [prompt, setPrompt] = useState(projectDescription || "");
    const [generating, setGenerating] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast.error("Please enter a design description");
            return;
        }

        setGenerating(true);
        const fullPrompt = `Create a professional fashion/fabric design concept: ${prompt}. The image should be a high-quality, photorealistic fashion design illustration showing the garment or fabric pattern clearly. Studio lighting, elegant presentation.`;

        const result = await fetchApi(`/core/generate/`, { method: 'POST', body: { prompt: fullPrompt } });
        onImageGenerated({
            url: result.url,
            name: `AI Design - ${prompt.substring(0, 30)}`,
            type: "ai_generated",
        });
        toast.success("AI design generated!");
        setGenerating(false);
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label className="text-sm font-medium">Design Description for AI</Label>
                <Textarea
                    placeholder="Describe the fabric design you want to generate... e.g. 'A royal blue velvet evening gown with gold embroidery, flowing silhouette, intricate paisley patterns'"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-[120px]"
                />
            </div>
            <Button
                onClick={handleGenerate}
                disabled={generating}
                className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
            >
                {generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <Sparkles className="w-4 h-4" />
                )}
                {generating ? "Generating Design..." : "Generate with AI"}
            </Button>
        </div>
    );
}