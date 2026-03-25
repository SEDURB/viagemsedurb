import { mockRequests, type VehicleRequest } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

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

function getWeekDays(): Date[] {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7));
  monday.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

const dayNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

function formatDate(d: Date) {
  return d.toISOString().split("T")[0];
}

function isToday(d: Date) {
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export default function WeeklyCalendar() {
  const weekDays = getWeekDays();

  const requestsByDay: Record<string, VehicleRequest[]> = {};
  weekDays.forEach((d) => {
    const key = formatDate(d);
    requestsByDay[key] = mockRequests.filter((r) => r.departureDate === key);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <CalendarDays className="h-5 w-5" />
          Agendamentos da Semana
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2 min-w-[600px]">
          {weekDays.map((d, i) => {
            const key = formatDate(d);
            const reqs = requestsByDay[key] || [];
            const today = isToday(d);

            return (
              <div key={key} className="flex flex-col">
                <div
                  className={`text-center text-xs font-semibold pb-1.5 mb-1.5 border-b ${
                    today
                      ? "text-primary border-primary"
                      : "text-muted-foreground border-border"
                  }`}
                >
                  <div>{dayNames[i]}</div>
                  <div className={`text-sm ${today ? "font-bold" : ""}`}>
                    {d.getDate()}/{d.getMonth() + 1}
                  </div>
                </div>
                <div className="space-y-1.5 min-h-[60px]">
                  {reqs.length === 0 && (
                    <p className="text-[10px] text-muted-foreground text-center pt-2">—</p>
                  )}
                  {reqs.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded border p-1.5 text-[11px] leading-tight ${statusColors[r.status]}`}
                    >
                      <p className="font-medium truncate">{r.destination}</p>
                      <p className="opacity-75">{r.departureTime}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Scroll hint for mobile */}
        <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t">
            {Object.entries(statusLabel).map(([key, label]) => (
              <div key={key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={`h-2.5 w-2.5 rounded-full ${statusDot[key]}`} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
