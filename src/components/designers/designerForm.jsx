import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Save, X } from "lucide-react";

export default function DesignerForm({ designer, onSubmit, onCancel, isLoading }) {
    const [form, setForm] = useState({
        name: designer?.name || "",
        email: designer?.email || "",
        age: designer?.age || "",
        phone: designer?.phone || "",
        password: designer?.password || "",
        status: designer?.status || "active",
    });
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ ...form, age: form.age ? Number(form.age) : undefined });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Full Name *</Label>
                    <Input
                        placeholder="Enter designer's name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                        className="h-11"
                    />
                </div>
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Email Address *</Label>
                    <Input
                        type="email"
                        placeholder="designer@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                        className="h-11"
                    />
                </div>
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Age</Label>
                    <Input
                        type="number"
                        placeholder="25"
                        value={form.age}
                        onChange={(e) => setForm({ ...form, age: e.target.value })}
                        className="h-11"
                    />
                </div>
                <div className="space-y-2">
                    <Label className="text-sm font-medium">Phone Number</Label>
                    <Input
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="h-11"
                    />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label className="text-sm font-medium">Password *</Label>
                    <div className="relative">
                        <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Create a secure password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required={!designer}
                            className="h-11 pr-12"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <Button type="button" variant="outline" onClick={onCancel} className="gap-2">
                    <X className="w-4 h-4" /> Cancel
                </Button>
                <Button type="submit" className="gap-2 bg-primary hover:bg-primary/90" disabled={isLoading}>
                    {isLoading ? (
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                        <Save className="w-4 h-4" />
                    )}
                    {designer ? "Update Designer" : "Register Designer"}
                </Button>
            </div>
        </form>
    );
}