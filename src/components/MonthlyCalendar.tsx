import { useState } from "react";
import { mockRequests, type VehicleRequest } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

const statusColors: Record<string, string> = {
  pendente: "bg-warning/20 border-warning text-warning-foreground",
  aprovada: "bg-success/20 border-success text-success-foreground",
  rejeitada: "bg-destructive/20 border-destructive text-destructive-foreground",
  concluida: "bg-info/20 border-info text-info-foreground",
};

const statusDot: Record<string, string> = {
  pendente: "bg-warning",
  aprovada: "bg-success",
  rejeitada: "bg-destructive",
  concluida: "bg-info",
};

const statusLabel: Record<string, string> = {
  pendente: "Pendente",
  aprovada: "Aprovada",
  rejeitada: "Rejeitada",
  concluida: "Concluída",
};

const dayNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const monthNames = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function getMonthGrid(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Monday-based week: 0=Mon, 6=Sun
  const startDow = (firstDay.getDay() + 6) % 7;
  const endDow = (lastDay.getDay() + 6) % 7;

  const start = new Date(firstDay);
  start.setDate(start.getDate() - startDow);

  const end = new Date(lastDay);
  end.setDate(end.getDate() + (6 - endDow));

  const days: Date[] = [];
  const cur = new Date(start);
  while (cur <= end) {
    days.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

function formatDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isToday(d: Date) {
  return d.toDateString() === new Date().toDateString();
}

export default function MonthlyCalendar() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const days = getMonthGrid(year, month);

  const requestsByDay: Record<string, VehicleRequest[]> = {};
  mockRequests.forEach((r) => {
    if (!requestsByDay[r.departureDate]) requestsByDay[r.departureDate] = [];
    requestsByDay[r.departureDate].push(r);
  });

  const prev = () => setCurrentMonth(new Date(year, month - 1, 1));
  const next = () => setCurrentMonth(new Date(year, month + 1, 1));
  const today = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarDays className="h-5 w-5" />
            {monthNames[month]} {year}
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" onClick={prev} className="h-8 w-8">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={today} className="h-8 text-xs">
              Hoje
            </Button>
            <Button variant="outline" size="icon" onClick={next} className="h-8 w-8">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
          {/* Header */}
          {dayNames.map((name) => (
            <div
              key={name}
              className="bg-muted px-1 py-2 text-center text-xs font-semibold text-muted-foreground"
            >
              {name}
            </div>
          ))}

          {/* Days */}
          {days.map((d) => {
            const key = formatDate(d);
            const reqs = requestsByDay[key] || [];
            const isCurrentMonth = d.getMonth() === month;
            const todayCell = isToday(d);

            return (
              <div
                key={key}
                className={`bg-background min-h-[80px] p-1 flex flex-col ${
                  !isCurrentMonth ? "opacity-40" : ""
                }`}
              >
                <span
                  className={`text-xs font-medium self-end rounded-full w-6 h-6 flex items-center justify-center ${
                    todayCell
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground"
                  }`}
                >
                  {d.getDate()}
                </span>
                <div className="flex-1 space-y-0.5 mt-0.5 overflow-hidden">
                  {reqs.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className={`rounded border px-1 py-0.5 text-[10px] leading-tight truncate ${statusColors[r.status]}`}
                      title={`${r.destination} - ${r.departureTime}`}
                    >
                      {r.destination}
                    </div>
                  ))}
                  {reqs.length > 3 && (
                    <p className="text-[9px] text-muted-foreground text-center">
                      +{reqs.length - 3} mais
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t">
          {Object.entries(statusLabel).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={`h-2.5 w-2.5 rounded-full ${statusDot[key]}`} />
              {label}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
