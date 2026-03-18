import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Scissors, Crown, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Welcome() {
    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-primary blur-3xl" />
                <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-accent blur-3xl" />
            </div>

            {/* Navigation */}
            <nav className="relative z-10 flex items-center justify-between px-6 md:px-16 py-6">
                <div className="flex items-center gap-2">
                    <Crown className="w-8 h-8 text-accent" />
                    <span className="font-heading text-2xl font-bold text-foreground tracking-wide">VELVETRA</span>
                </div>
                <Link to="/AdminLogin">
                    <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all">
                        Admin Login
                    </Button>
                </Link>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 flex flex-col items-center justify-center px-6 pt-16 md:pt-24 pb-12">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center max-w-4xl"
                >
                    <div className="inline-flex items-center gap-2 bg-secondary px-4 py-2 rounded-full mb-8">
                        <Sparkles className="w-4 h-4 text-accent" />
                        <span className="text-sm font-medium text-secondary-foreground">Premium Fabric Design Platform</span>
                    </div>

                    <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-bold text-foreground leading-tight">
                        Where Fabric
                        <br />
                        Meets <span className="text-accent italic">Artistry</span>
                    </h1>

                    <p className="mt-8 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                        Craft exquisite designs for dresses, suits, sarees, and bespoke fabrics.
                        VELVETRA empowers designers to create, manage, and deliver stunning textile masterpieces.
                    </p>

                    <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/AdminLogin">
                            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-lg font-medium gap-2">
                                Get Started <ArrowRight className="w-5 h-5" />
                            </Button>
                        </Link>
                    </div>
                </motion.div>

                {/* Feature Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full"
                >
                    {[
                        {
                            icon: <Scissors className="w-6 h-6" />,
                            title: "Design Studio",
                            desc: "Upload patterns, generate AI designs, and craft beautiful fabric concepts"
                        },
                        {
                            icon: <Crown className="w-6 h-6" />,
                            title: "Project Management",
                            desc: "Organize, preview, and manage all your design projects in one place"
                        },
                        {
                            icon: <Sparkles className="w-6 h-6" />,
                            title: "AI Generation",
                            desc: "Describe your vision and let AI create stunning fabric design concepts"
                        }
                    ].map((feature, i) => (
                        <div
                            key={i}
                            className="group bg-card border border-border rounded-2xl p-8 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5 transition-all duration-300"
                        >
                            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all">
                                {feature.icon}
                            </div>
                            <h3 className="font-heading text-xl font-semibold mt-5 text-foreground">{feature.title}</h3>
                            <p className="mt-3 text-muted-foreground leading-relaxed">{feature.desc}</p>
                        </div>
                    ))}
                </motion.div>

                {/* Footer */}
                <div className="mt-24 pb-8 text-center text-muted-foreground text-sm">
                    <p>© 2026 VELVETRA — Premium Fabric Design Platform</p>
                </div>
            </main>
        </div>
    );
}