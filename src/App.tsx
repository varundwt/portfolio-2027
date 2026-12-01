import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { LenisProvider } from "@/hooks/useLenis";
import { useTheme } from "@/hooks/useTheme";
import { Grain } from "@/components/layout/Grain";
import { Pond } from "@/components/layout/Pond";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";

export default function App() {
  const { theme } = useTheme();

  return (
    <LenisProvider>
      <Pond />
      <Grain />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        theme={theme}
        position="bottom-center"
        style={
          {
            "--normal-bg": "hsl(var(--elevated))",
            "--normal-text": "hsl(var(--foreground))",
            "--normal-border": "hsl(var(--border-strong))",
            "--success-bg": "hsl(var(--elevated))",
            "--success-text": "hsl(var(--foreground))",
            "--success-border": "hsl(var(--accent))",
            "--error-bg": "hsl(var(--elevated))",
            "--error-text": "hsl(var(--foreground))",
            "--error-border": "hsl(var(--destructive))",
            fontFamily: "inherit",
          } as React.CSSProperties
        }
      />
    </LenisProvider>
  );
}
