import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Flashy — Flashcard Quiz App" },
      {
        name: "description",
        content:
          "Study smarter with Flashy: create, edit, and quiz yourself with clean, distraction-free flashcards.",
      },
      { property: "og:title", content: "Flashy — Flashcard Quiz App" },
      {
        property: "og:description",
        content: "Create, edit, and quiz yourself with clean, distraction-free flashcards.",
      },
    ],
  }),
  component: Index,
});

type Flashcard = {
  id: string;
  question: string;
  answer: string;
  createdAt: number;
};

const STORAGE_KEY = "flashy.cards.v1";

const SAMPLE: Flashcard[] = [
  {
    id: "s1",
    question: "What is the capital of France?",
    answer: "Paris",
    createdAt: Date.now() - 3000,
  },
  {
    id: "s2",
    question: "What does HTML stand for?",
    answer: "HyperText Markup Language",
    createdAt: Date.now() - 2000,
  },
  {
    id: "s3",
    question: "What is 12 × 8?",
    answer: "96",
    createdAt: Date.now() - 1000,
  },
];

function Index() {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Flashcard | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  // hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Flashcard[];
        setCards(parsed);
      } else {
        setCards(SAMPLE);
      }
    } catch {
      setCards(SAMPLE);
    }
    setHydrated(true);
  }, []);

  // persist
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }, [cards, hydrated]);

  // keep index in bounds
  useEffect(() => {
    if (index >= cards.length) setIndex(Math.max(0, cards.length - 1));
  }, [cards.length, index]);

  // reset flip on nav
  useEffect(() => {
    setShowAnswer(false);
  }, [index]);

  const current = cards[index];
  const total = cards.length;

  const progress = useMemo(
    () => (total === 0 ? 0 : Math.round(((index + 1) / total) * 100)),
    [index, total],
  );

  function openAdd() {
    setEditing(null);
    setQuestion("");
    setAnswer("");
    setDialogOpen(true);
  }

  function openEdit(card: Flashcard) {
    setEditing(card);
    setQuestion(card.question);
    setAnswer(card.answer);
    setDialogOpen(true);
  }

  function saveCard() {
    const q = question.trim();
    const a = answer.trim();
    if (!q || !a) {
      toast.error("Both question and answer are required");
      return;
    }
    if (editing) {
      setCards((prev) =>
        prev.map((c) => (c.id === editing.id ? { ...c, question: q, answer: a } : c)),
      );
      toast.success("Card updated");
    } else {
      const newCard: Flashcard = {
        id: crypto.randomUUID(),
        question: q,
        answer: a,
        createdAt: Date.now(),
      };
      setCards((prev) => [...prev, newCard]);
      setIndex(cards.length); // jump to new card
      toast.success("Card added");
    }
    setDialogOpen(false);
  }

  function deleteCard(id: string) {
    setCards((prev) => prev.filter((c) => c.id !== id));
    toast("Card deleted");
  }

  function prev() {
    if (total === 0) return;
    setIndex((i) => (i - 1 + total) % total);
  }
  function next() {
    if (total === 0) return;
    setIndex((i) => (i + 1) % total);
  }
  function shuffle() {
    if (total <= 1) return;
    setCards((prev) => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
    setIndex(0);
    toast("Shuffled");
  }

  // keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (dialogOpen) return;
      const t = e.target as HTMLElement | null;
      if (t && ["INPUT", "TEXTAREA"].includes(t.tagName)) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " ") {
        e.preventDefault();
        setShowAnswer((s) => !s);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialogOpen, total]);

  return (
    <div className="min-h-screen bg-background">
      <Toaster richColors position="top-center" />

      <header className="border-b border-border/60 bg-card/40 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Flashy</h1>
              <p className="text-xs text-muted-foreground">Flashcard quiz app</p>
            </div>
          </div>
          <Button onClick={openAdd} size="sm">
            <Plus className="mr-1 h-4 w-4" /> New card
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        {/* Progress */}
        <div className="mb-6 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Card{" "}
            <span className="font-medium text-foreground">
              {total === 0 ? 0 : index + 1}
            </span>{" "}
            of <span className="font-medium text-foreground">{total}</span>
          </span>
          <div className="flex items-center gap-3">
            <span>{progress}%</span>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Flashcard */}
        {total === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="text-base font-medium">No flashcards yet</div>
              <p className="max-w-sm text-sm text-muted-foreground">
                Add your first flashcard to start studying.
              </p>
              <Button onClick={openAdd} className="mt-2">
                <Plus className="mr-1 h-4 w-4" /> Create a card
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div>
            <button
              type="button"
              onClick={() => setShowAnswer((s) => !s)}
              className="group relative block w-full text-left"
              aria-label="Toggle answer"
            >
              <Card className="min-h-[320px] transition hover:border-primary/40">
                <CardContent className="flex min-h-[320px] flex-col justify-between p-8">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    {showAnswer ? "Answer" : "Question"}
                  </div>
                  <div className="flex flex-1 items-center justify-center py-6">
                    <p className="max-w-xl text-center text-2xl font-medium leading-snug text-foreground">
                      {showAnswer ? current.answer : current.question}
                    </p>
                  </div>
                  <div className="text-center text-xs text-muted-foreground">
                    Click card or press{" "}
                    <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 text-[10px]">
                      Space
                    </kbd>{" "}
                    to {showAnswer ? "hide" : "show"} answer
                  </div>
                </CardContent>
              </Card>
            </button>

            {/* Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Button variant="outline" onClick={prev} disabled={total <= 1}>
                <ChevronLeft className="mr-1 h-4 w-4" /> Previous
              </Button>
              <Button onClick={() => setShowAnswer((s) => !s)} className="min-w-[140px]">
                {showAnswer ? (
                  <>
                    <RotateCcw className="mr-1 h-4 w-4" /> Hide answer
                  </>
                ) : (
                  <>Show answer</>
                )}
              </Button>
              <Button variant="outline" onClick={next} disabled={total <= 1}>
                Next <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>

            <div className="mt-3 flex items-center justify-center gap-2">
              <Button variant="ghost" size="sm" onClick={shuffle} disabled={total <= 1}>
                <Shuffle className="mr-1 h-4 w-4" /> Shuffle
              </Button>
              <Button variant="ghost" size="sm" onClick={() => openEdit(current)}>
                <Pencil className="mr-1 h-4 w-4" /> Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteCard(current.id)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="mr-1 h-4 w-4" /> Delete
              </Button>
            </div>
          </div>
        )}

        {/* All cards list */}
        {total > 0 && (
          <section className="mt-12">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Your deck</h2>
              <span className="text-xs text-muted-foreground">{total} cards</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {cards.map((c, i) => (
                <Card
                  key={c.id}
                  className={`cursor-pointer transition hover:border-primary/40 ${
                    i === index ? "border-primary/60 ring-1 ring-primary/30" : ""
                  }`}
                  onClick={() => setIndex(i)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          #{i + 1}
                        </div>
                        <p className="mt-1 truncate text-sm font-medium">{c.question}</p>
                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {c.answer}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(c);
                          }}
                          aria-label="Edit card"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCard(c.id);
                          }}
                          aria-label="Delete card"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit flashcard" : "New flashcard"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="q">Question</Label>
              <Textarea
                id="q"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What do you want to remember?"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="a">Answer</Label>
              <Textarea
                id="a"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="The answer"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveCard}>{editing ? "Save changes" : "Add card"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
