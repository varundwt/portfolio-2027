import { ArrowUp, Briefcase, Clock, Code2, Copy, FileText, Heart, GraduationCap, Home, MessageCircle, Moon, Sparkles, Sun, User, Wrench, BarChart3 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { links } from "@/data/links";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";
import { copyEmail } from "@/hooks/useCopyToClipboard";
import { useLenis, useLockScroll } from "@/hooks/useLenis";
import { setPaletteOpen, usePaletteOpen } from "@/hooks/usePalette";
import { useTheme } from "@/hooks/useTheme";

const sectionItems = [
  { id: "hero", label: "Top", icon: ArrowUp },
  { id: "about", label: "About", icon: User },
  { id: "experience", label: "Experience", icon: Clock },
  { id: "work", label: "Selected work", icon: Briefcase },
  { id: "github", label: "GitHub activity", icon: Code2 },
  { id: "impact", label: "Impact", icon: BarChart3 },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "hobbies", label: "Hobbies", icon: Heart },
  { id: "talk", label: "Radio check (chat)", icon: MessageCircle },
  { id: "contact", label: "Summit register (contact)", icon: Home },
];

export function CommandPalette() {
  const open = usePaletteOpen();
  const { scrollTo } = useLenis();
  const { isDark, toggle } = useTheme();
  useLockScroll(open);

  const run = (fn: () => void, delay = 0) => () => {
    setPaletteOpen(false);
    window.setTimeout(fn, delay);
  };

  return (
    <Dialog open={open} onOpenChange={setPaletteOpen}>
      <DialogContent className="p-0" aria-describedby="palette-desc">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription id="palette-desc" className="sr-only">
          Jump to a section, open links, copy my email or switch theme.
        </DialogDescription>
        <Command loop>
          <CommandInput placeholder="Type a command or search…" />
          <CommandList>
            <CommandEmpty>Nothing found.</CommandEmpty>
            <CommandGroup heading="Go to">
              {sectionItems.map(({ id, label, icon: Icon }) => (
                <CommandItem key={id} value={`go ${label}`} onSelect={run(() => scrollTo(id === "hero" ? 0 : `#${id}`), 250)}>
                  <Icon aria-hidden className="size-4 text-muted-foreground" />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Actions">
              <CommandItem value="open resume download" onSelect={run(() => window.open(links.resume, "_blank", "noopener noreferrer"))}>
                <FileText aria-hidden className="size-4 text-muted-foreground" />
                Open résumé
              </CommandItem>
              <CommandItem value="open github" onSelect={run(() => window.open(links.github, "_blank", "noopener"))}>
                <GithubIcon aria-hidden className="size-4 text-muted-foreground" />
                Open GitHub
              </CommandItem>
              <CommandItem value="open linkedin" onSelect={run(() => window.open(links.linkedin, "_blank", "noopener"))}>
                <LinkedinIcon aria-hidden className="size-4 text-muted-foreground" />
                Open LinkedIn
              </CommandItem>
              <CommandItem value="copy email" onSelect={run(() => void copyEmail())}>
                <Copy aria-hidden className="size-4 text-muted-foreground" />
                Copy email
              </CommandItem>
              <CommandItem value="toggle theme dark light" onSelect={run(() => toggle(), 150)}>
                {isDark ? <Sun aria-hidden className="size-4 text-muted-foreground" /> : <Moon aria-hidden className="size-4 text-muted-foreground" />}
                Switch to {isDark ? "light" : "dark"} theme
              </CommandItem>
            </CommandGroup>
          </CommandList>
          <div className="label flex items-center justify-between border-t border-border px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5"><Sparkles aria-hidden className="size-3" /> Quick jump</span>
            <span>Esc to close</span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
