import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Activity, Flame, Footprints, Timer, Plus, Trash2, TrendingUp, Dumbbell } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: Index,
});

type Entry = {
  id: string;
  date: string; // YYYY-MM-DD
  type: string;
  duration: number; // minutes
  calories: number;
  steps: number;
};

const STORAGE_KEY = "pulsefit.entries.v1";
const GOALS = { steps: 10000, calories: 500, duration: 45 };
const EXERCISE_TYPES = ["Running", "Walking", "Cycling", "Strength", "Yoga", "HIIT", "Swimming", "Other"];

const todayISO = () => new Date().toISOString().slice(0, 10);

function loadEntries(): Entry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Entry[]) : [];
  } catch {
    return [];
  }
}

function Index() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [mounted, setMounted] = useState(false);

  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState("Running");
  const [duration, setDuration] = useState("");
  const [calories, setCalories] = useState("");
  const [steps, setSteps] = useState("");

  useEffect(() => {
    setEntries(loadEntries());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries, mounted]);

  const today = todayISO();
  const todayEntries = entries.filter((e) => e.date === today);
  const todaySum = todayEntries.reduce(
    (a, e) => ({
      steps: a.steps + e.steps,
      calories: a.calories + e.calories,
      duration: a.duration + e.duration,
    }),
    { steps: 0, calories: 0, duration: 0 },
  );

  const weekData = useMemo(() => {
    const days: { label: string; date: string; calories: number; steps: number; duration: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      const dayEntries = entries.filter((e) => e.date === iso);
      days.push({
        label,
        date: iso,
        calories: dayEntries.reduce((a, e) => a + e.calories, 0),
        steps: dayEntries.reduce((a, e) => a + e.steps, 0),
        duration: dayEntries.reduce((a, e) => a + e.duration, 0),
      });
    }
    return days;
  }, [entries]);

  const weekTotals = weekData.reduce(
    (a, d) => ({
      calories: a.calories + d.calories,
      steps: a.steps + d.steps,
      duration: a.duration + d.duration,
    }),
    { calories: 0, steps: 0, duration: 0 },
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const dur = Number(duration) || 0;
    const cal = Number(calories) || 0;
    const stp = Number(steps) || 0;
    if (dur === 0 && cal === 0 && stp === 0) {
      toast.error("Add at least one value");
      return;
    }
    const entry: Entry = {
      id: crypto.randomUUID(),
      date,
      type,
      duration: dur,
      calories: cal,
      steps: stp,
    };
    setEntries((prev) => [entry, ...prev]);
    setDuration("");
    setCalories("");
    setSteps("");
    toast.success(`${type} logged`);
  }

  function remove(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  return (
    <div className="min-h-screen">
      <Toaster position="top-center" richColors />
      <header className="border-b border-border/60 bg-background/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center">
              <Activity className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-none">PulseFit</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Your daily fitness tracker</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground">Today</p>
            <p className="text-sm font-medium">
              {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <section>
          <h2 className="text-2xl font-bold mb-4">Today's progress</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={<Footprints className="h-5 w-5" />}
              label="Steps"
              value={todaySum.steps.toLocaleString()}
              goal={GOALS.steps}
              current={todaySum.steps}
              unit="steps"
            />
            <StatCard
              icon={<Flame className="h-5 w-5" />}
              label="Calories"
              value={todaySum.calories.toLocaleString()}
              goal={GOALS.calories}
              current={todaySum.calories}
              unit="kcal"
              accent
            />
            <StatCard
              icon={<Timer className="h-5 w-5" />}
              label="Active time"
              value={`${todaySum.duration}`}
              goal={GOALS.duration}
              current={todaySum.duration}
              unit="min"
            />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3 shadow-sm">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Weekly overview</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {weekTotals.steps.toLocaleString()} steps · {weekTotals.calories.toLocaleString()} kcal ·{" "}
                  {weekTotals.duration} min
                </p>
              </div>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="calories" fill="var(--chart-1)" radius={[8, 8, 0, 0]} name="Calories" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="h-40 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weekData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="label" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="steps"
                      stroke="var(--chart-2)"
                      strokeWidth={2.5}
                      dot={{ fill: "var(--chart-2)", r: 3 }}
                      name="Steps"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Plus className="h-4 w-4" /> Log activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="date" className="text-xs">Date</Label>
                    <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="type" className="text-xs">Exercise</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger id="type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EXERCISE_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="dur" className="text-xs">Minutes</Label>
                    <Input id="dur" type="number" min="0" placeholder="30" value={duration} onChange={(e) => setDuration(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="cal" className="text-xs">Calories</Label>
                    <Input id="cal" type="number" min="0" placeholder="250" value={calories} onChange={(e) => setCalories(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="stp" className="text-xs">Steps</Label>
                    <Input id="stp" type="number" min="0" placeholder="3000" value={steps} onChange={(e) => setSteps(e.target.value)} />
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  <Plus className="h-4 w-4 mr-1" /> Add entry
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold">Recent activity</h2>
            <span className="text-xs text-muted-foreground">{entries.length} total</span>
          </div>
          {entries.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                <Dumbbell className="h-8 w-8 mx-auto mb-3 opacity-40" />
                <p className="text-sm">No activity yet. Log your first workout above.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {entries.slice(0, 12).map((e) => (
                <Card key={e.id} className="shadow-none">
                  <CardContent className="py-3 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Dumbbell className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{e.type}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(e.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                    <div className="hidden sm:flex items-center gap-6 text-xs text-muted-foreground">
                      {e.duration > 0 && <span><Timer className="h-3 w-3 inline mr-1" />{e.duration}m</span>}
                      {e.calories > 0 && <span><Flame className="h-3 w-3 inline mr-1" />{e.calories} kcal</span>}
                      {e.steps > 0 && <span><Footprints className="h-3 w-3 inline mr-1" />{e.steps.toLocaleString()}</span>}
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => remove(e.id)} aria-label="Delete">
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  goal,
  current,
  unit,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  goal: number;
  current: number;
  unit: string;
  accent?: boolean;
}) {
  const pct = Math.min(100, Math.round((current / goal) * 100));
  return (
    <Card className="shadow-sm overflow-hidden relative">
      <CardContent className="pt-6 pb-5">
        <div className="flex items-center justify-between mb-3">
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${accent ? "bg-accent text-accent-foreground" : "bg-primary/15 text-primary"}`}>
            {icon}
          </div>
          <span className="text-xs font-medium text-muted-foreground">{pct}% of goal</span>
        </div>
        <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-3xl font-bold tracking-tight">{value}</span>
          <span className="text-sm text-muted-foreground">{unit}</span>
        </div>
        <Progress value={pct} className="mt-4 h-2" />
        <p className="text-xs text-muted-foreground mt-2">Goal: {goal.toLocaleString()} {unit}</p>
      </CardContent>
    </Card>
  );
}
