import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Copy, Quote, RefreshCw, Share2, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quotable — Random Quote Generator" },
      {
        name: "description",
        content:
          "Discover inspiring quotes from famous thinkers. Generate, copy, and share random quotes with a clean, minimal interface.",
      },
      { property: "og:title", content: "Quotable — Random Quote Generator" },
      {
        property: "og:description",
        content:
          "Discover inspiring quotes from famous thinkers. Generate, copy, and share random quotes with a clean, minimal interface.",
      },
    ],
  }),
  component: Index,
});

type QuoteItem = {
  id: string;
  text: string;
  author: string;
  category: "inspiration" | "wisdom" | "creativity" | "life" | "success";
};

const QUOTES: QuoteItem[] = [
  {
    id: "1",
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
    category: "inspiration",
  },
  {
    id: "2",
    text: "Life is what happens when you're busy making other plans.",
    author: "John Lennon",
    category: "life",
  },
  {
    id: "3",
    text: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
    category: "inspiration",
  },
  {
    id: "4",
    text: "It is during our darkest moments that we must focus to see the light.",
    author: "Aristotle",
    category: "wisdom",
  },
  {
    id: "5",
    text: "Creativity is intelligence having fun.",
    author: "Albert Einstein",
    category: "creativity",
  },
  {
    id: "6",
    text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    author: "Winston Churchill",
    category: "success",
  },
  {
    id: "7",
    text: "Do not go where the path may lead, go instead where there is no path and leave a trail.",
    author: "Ralph Waldo Emerson",
    category: "wisdom",
  },
  {
    id: "8",
    text: "You miss 100% of the shots you don't take.",
    author: "Wayne Gretzky",
    category: "success",
  },
  {
    id: "9",
    text: "Everything you've ever wanted is on the other side of fear.",
    author: "George Addair",
    category: "inspiration",
  },
  {
    id: "10",
    text: "Happiness is not something ready made. It comes from your own actions.",
    author: "Dalai Lama",
    category: "life",
  },
  {
    id: "11",
    text: "Simplicity is the ultimate sophistication.",
    author: "Leonardo da Vinci",
    category: "creativity",
  },
  {
    id: "12",
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
    category: "creativity",
  },
];

const CATEGORIES: { label: string; value: QuoteItem["category"] | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Inspiration", value: "inspiration" },
  { label: "Wisdom", value: "wisdom" },
  { label: "Creativity", value: "creativity" },
  { label: "Life", value: "life" },
  { label: "Success", value: "success" },
];

function getRandomQuote(quotes: QuoteItem[], excludeId?: string): QuoteItem {
  const pool = excludeId ? quotes.filter((q) => q.id !== excludeId) : quotes;
  if (pool.length === 0) return quotes[Math.floor(Math.random() * quotes.length)];
  return pool[Math.floor(Math.random() * pool.length)];
}

function Index() {
  const [category, setCategory] = useState<QuoteItem["category"] | "all">("all");
  const [current, setCurrent] = useState<QuoteItem | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const filtered = useMemo(
    () => (category === "all" ? QUOTES : QUOTES.filter((q) => q.category === category)),
    [category],
  );

  useEffect(() => {
    setCurrent(getRandomQuote(filtered));
  }, [filtered.length]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === " ") {
        e.preventDefault();
        generateNew();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtered, current]);

  function generateNew() {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrent(getRandomQuote(filtered, current?.id));
      setIsAnimating(false);
    }, 180);
  }

  function copyToClipboard() {
    if (!current) return;
    const text = `"${current.text}" — ${current.author}`;
    navigator.clipboard.writeText(text).then(() => {
      toast.success("Quote copied to clipboard");
    });
  }

  function shareOnTwitter() {
    if (!current) return;
    const text = encodeURIComponent(`"${current.text}" — ${current.author}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank", "noopener,noreferrer");
  }

  function shareNative() {
    if (!current) return;
    const text = `"${current.text}" — ${current.author}`;
    if (navigator.share) {
      navigator.share({ title: "Quotable Quote", text }).catch(() => {});
    } else {
      copyToClipboard();
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster richColors position="top-center" />

      <header className="border-b border-border/60 bg-card/40 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Quote className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Quotable</h1>
              <p className="text-xs text-muted-foreground">Random quote generator</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col items-center px-6 py-12">
        {/* Category filter */}
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                category === c.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Quote card */}
        <Card className="w-full">
          <CardContent className="flex min-h-[320px] flex-col justify-between p-8 sm:p-12">
            <div
              className={`transition-opacity duration-200 ${isAnimating ? "opacity-0" : "opacity-100"}`}
            >
              <Quote className="mb-6 h-8 w-8 text-primary/60" />
              <blockquote className="text-2xl font-medium leading-relaxed text-foreground sm:text-3xl">
                {current ? current.text : "Loading quote…"}
              </blockquote>
              <div className="mt-8 flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <p className="text-sm font-medium text-muted-foreground sm:text-base">
                  {current ? current.author : ""}
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyToClipboard}
                  disabled={!current}
                  aria-label="Copy quote"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareOnTwitter}
                  disabled={!current}
                  aria-label="Share on Twitter"
                >
                  <Twitter className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={shareNative}
                  disabled={!current}
                  aria-label="Share quote"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={generateNew} disabled={!current} className="gap-2">
                <RefreshCw className={`h-4 w-4 ${isAnimating ? "animate-spin" : ""}`} />
                New Quote
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Press{" "}
          <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 text-[10px]">
            Space
          </kbd>{" "}
          to generate a new quote
        </p>
      </main>
    </div>
  );
}
