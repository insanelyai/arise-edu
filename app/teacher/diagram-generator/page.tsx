"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Sparkles, Image as ImageIcon, Grid3x3, X, Download, Lightbulb, AlertCircle } from "lucide-react";

interface DiagramItem {
  _id: string;
  prompt: string;
  enhancedPrompt?: string;
  createdAt: string;
  imageUrl: string;
}

export default function DiagramGeneratorPage() {
  const [prompt, setPrompt] = useState<string>("");
  const [enhancedPrompt, setEnhancedPrompt] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [enhancing, setEnhancing] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [diagrams, setDiagrams] = useState<DiagramItem[]>([]);
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [isLoadingDiagrams, setIsLoadingDiagrams] = useState<boolean>(false);
  const { toast } = useToast();

  const suggestions = [
    "Geometric construction of a triangle with all three medians",
    "Diagram showing the water cycle with evaporation, condensation, and precipitation",
    "Cross-section of a plant cell showing organelles",
    "Pythagorean theorem visual proof with squares on triangle sides",
    "Coordinate plane with quadratic function graph",
    "Human heart anatomy diagram with labeled chambers",
  ];

  const loadDiagrams = async () => {
    setIsLoadingDiagrams(true);
    try {
      const response = await fetch("/api/teacher/diagrams");
      if (response.ok) {
        const data = await response.json();
        setDiagrams(data.diagrams || []);
      }
    } catch (error) {
      console.error("Error loading diagrams:", error);
    } finally {
      setIsLoadingDiagrams(false);
    }
  };

  useEffect(() => {
    loadDiagrams();
  }, []);

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Error",
        description: "Please enter a prompt first",
        variant: "destructive",
      });
      return;
    }

    setEnhancing(true);
    setError(null);

    try {
      const response = await fetch("/api/teacher/enhance-prompt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to enhance prompt");
      }

      const data = await response.json();
      setEnhancedPrompt(data.enhancedPrompt);
      toast({
        title: "Prompt Enhanced",
        description: "Your prompt has been optimized for image generation",
      });
    } catch (error) {
      console.error("Error enhancing prompt:", error);
      setError(error instanceof Error ? error.message : "Failed to enhance prompt");
    } finally {
      setEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a description");
      return;
    }

    setLoading(true);
    setError(null);
    setImageUrl(null);

    try {
      const response = await fetch("/api/teacher/generate-diagram", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          enhancedPrompt: enhancedPrompt || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate diagram");
      }

      const data = await response.json();

      if (!data.imageUrl) {
        throw new Error("Image URL not found in response");
      }

      setImageUrl(data.imageUrl);
      loadDiagrams();

      toast({
        title: "Success",
        description: "Diagram generated successfully!",
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to generate diagram";
      if (!errorMessage.includes("not related to education")) {
        console.error("Generation Error:", error);
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!imageUrl) return;

    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `diagram-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
      setError("Failed to download image");
    }
  };

  const handleDiagramSelect = (diagram: DiagramItem) => {
    setImageUrl(diagram.imageUrl);
    setPrompt(diagram.prompt);
    setEnhancedPrompt(diagram.enhancedPrompt || "");
    setShowGallery(false);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Diagram Generator</h1>
          <p className="text-slate-600 mt-2">Create educational diagrams and geometric constructions from text</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowGallery(!showGallery)}
          className="flex items-center gap-2"
        >
          <Grid3x3 className="h-4 w-4" />
          <span>Gallery ({diagrams.length})</span>
        </Button>
      </div>

      {showGallery && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Diagram Gallery</h2>
            <Button variant="outline" onClick={() => setShowGallery(false)}>
              <X className="h-4 w-4 mr-2" />
              Close Gallery
            </Button>
          </div>
          {isLoadingDiagrams ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : diagrams.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
              <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No diagrams generated yet. Create your first diagram!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {diagrams.map((diagram) => (
                <Card
                  key={diagram._id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleDiagramSelect(diagram)}
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                      <img
                        src={diagram.imageUrl}
                        alt={diagram.prompt}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-sm text-gray-600 line-clamp-2">{diagram.prompt}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(diagram.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-slate-800 mb-4">Generate Diagram</h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Describe what you want to visualize
                </label>
                <Input
                  type="text"
                  placeholder="e.g., Geometric construction of a triangle with medians"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full"
                />
              </div>

              {enhancedPrompt && (
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">
                    Enhanced Prompt
                  </label>
                  <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                    <p className="text-sm text-slate-700">{enhancedPrompt}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleEnhancePrompt}
                  disabled={enhancing || !prompt.trim()}
                  className="flex-1"
                >
                  <Lightbulb className="h-4 w-4 mr-2" />
                  {enhancing ? "Enhancing..." : "Enhance Prompt"}
                </Button>
                <Button
                  onClick={handleGenerate}
                  disabled={loading || !prompt.trim()}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {loading ? "Generating..." : "Generate"}
                </Button>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border-2 border-red-200 rounded-lg shadow-sm">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-900 mb-1">Validation Error</p>
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-medium text-slate-700 mb-3">Suggestions</h3>
              <div className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => setPrompt(suggestion)}
                    className="w-full text-left p-3 text-sm text-slate-600 hover:bg-indigo-50 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>

        <div>
          {imageUrl ? (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-800">Generated Diagram</h2>
                <Button variant="outline" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                <img
                  src={imageUrl || undefined}
                  alt="Generated diagram"
                  className="w-full h-full object-contain"
                />
              </div>
            </Card>
          ) : (
            <Card className="p-6">
              <div className="flex flex-col items-center justify-center h-[500px] text-center">
                <ImageIcon className="h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-600 mb-2">No Diagram Generated</h3>
                <p className="text-slate-500 max-w-md">
                  Enter a description and click generate to create your diagram
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

