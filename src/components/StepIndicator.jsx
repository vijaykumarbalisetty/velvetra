import React from "react";
import { Check } from "lucide-react";

export default function StepIndicator({ steps, currentStep }) {
    return (
        <div className="flex items-center w-full mb-8">
            {steps.map((step, index) => {
                const stepNum = index + 1;
                const isCompleted = stepNum < currentStep;
                const isActive = stepNum === currentStep;

                return (
                    <React.Fragment key={index}>
                        <div className="flex flex-col items-center gap-2">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${isCompleted
                                        ? "bg-accent text-accent-foreground"
                                        : isActive
                                            ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                                            : "bg-secondary text-muted-foreground"
                                    }`}
                            >
                                {isCompleted ? <Check className="w-5 h-5" /> : stepNum}
                            </div>
                            <div className="text-center">
                                <p className={`text-xs font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                                    {step.label}
                                </p>
                                <p className="text-xs text-muted-foreground hidden sm:block">{step.sublabel}</p>
                            </div>
                        </div>
                        {index < steps.length - 1 && (
                            <div className={`flex-1 h-0.5 mx-3 mb-6 transition-all ${isCompleted ? "bg-accent" : "bg-border"}`} />
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}