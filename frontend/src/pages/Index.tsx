import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import InputPanel from "@/components/InputPanel";
import OutputPanel from "@/components/OutputPanel";

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const { toast } = useToast();

  const handleSubmit = async (formData: any) => {
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 3000));

      setResults(formData);
      toast({
        title: "Analysis Complete",
        description: "Your text analysis has been successfully processed.",
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description:
          "There was an error processing your request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background w-full">
      <Header />
      <div className="w-full p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[calc(100vh-120px)] w-full">
          {/* Left Panel - Inputs (30-35% width) */}
          <div className="lg:col-span-4 xl:col-span-3">
            <InputPanel
              onSubmit={handleSubmit}
              isLoading={isLoading}
              onStartAnalysis={() => setIsLoading(true)}
            />
          </div>

          {/* Right Panel - Outputs (65-70% width) */}
          <div className="lg:col-span-8 xl:col-span-9">
            <OutputPanel isLoading={isLoading} results={results} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
