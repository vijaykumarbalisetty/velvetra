import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Phone, Mail, Palette } from "lucide-react";
import { Link } from "react-router-dom";

export default function DesignerCard({ designer, projectCount, onEdit, onDelete }) {
    return (
        <Card className="border-border/60 hover:border-accent/40 hover:shadow-md transition-all duration-300 group">
            <CardContent className="p-6">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading text-xl font-bold">
                            {designer.name?.charAt(0)?.toUpperCase() || "D"}
                        </div>
                        <div>
                            <h3 className="font-heading text-lg font-semibold text-foreground">{designer.name}</h3>
                            <Badge
                                variant="secondary"
                                className={designer.status === "active" ? "bg-chart-5/10 text-chart-5 border-0" : "bg-destructive/10 text-destructive border-0"}
                            >
                                {designer.status || "active"}
                            </Badge>
                        </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => onEdit(designer)} className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onDelete(designer.id)} className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                    {designer.email && (
                        <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4" /> {designer.email}
                        </div>
                    )}
                    {designer.phone && (
                        <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" /> {designer.phone}
                        </div>
                    )}
                    {designer.age && (
                        <div className="flex items-center gap-2">
                            <span className="w-4 h-4 text-center text-xs font-bold">🎂</span> {designer.age} years old
                        </div>
                    )}
                </div>

                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Palette className="w-4 h-4" />
                        <span>{projectCount} project{projectCount !== 1 ? "s" : ""}</span>
                    </div>
                    <Link to={`/DesignSection?designerId=${designer.id}&designerName=${encodeURIComponent(designer.name)}`}>
                        <Button size="sm" variant="outline" className="text-xs">
                            Step 2: Start Project
                        </Button>
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}