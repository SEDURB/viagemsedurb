import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { type VehicleRequest } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Clock, Users, User, Building2, FileText, MessageSquare, Plus } from "lucide-react";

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

const statusBadgeClass: Record<string, string> = {
  pendente: "bg-warning text-warning-foreground hover:bg-warning/80",
  aprovada: "bg-success text-success-foreground hover:bg-success/80",
  rejeitada: "bg-destructive text-destructive-foreground hover:bg-destructive/80",
  concluida: "bg-info text-info-foreground hover:bg-info/80",
};

const dayNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const monthNames = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function getMonthGrid(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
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

function formatDateDisplay(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return `${d} de ${monthNames[m - 1]} de ${y}`;
}

function isToday(d: Date) {
  return d.toDateString() === new Date().toDateString();
}

export default function MonthlyCalendar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [requests, setRequests] = useState<VehicleRequest[]>([]);

  useEffect(() => {
    api.getRequests().then(setRequests).catch(() => {});
  }, []);

  const canRequest = user?.role === "solicitante";

  const handleNewRequest = () => {
    if (selectedDate) {
      navigate(`/solicitar?date=${selectedDate}`);
    }
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const days = getMonthGrid(year, month);

  const requestsByDay: Record<string, VehicleRequest[]> = {};
  requests.forEach((r) => {
    if (!requestsByDay[r.departureDate]) requestsByDay[r.departureDate] = [];
    requestsByDay[r.departureDate].push(r);
  });

  const selectedRequests = selectedDate ? requestsByDay[selectedDate] || [] : [];

  const prev = () => setCurrentMonth(new Date(year, month - 1, 1));
  const next = () => setCurrentMonth(new Date(year, month + 1, 1));
  const today = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  return (
    <>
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
            {dayNames.map((name) => (
              <div
                key={name}
                className="bg-muted px-1 py-2 text-center text-xs font-semibold text-muted-foreground"
              >
                {name}
              </div>
            ))}

            {days.map((d) => {
              const key = formatDate(d);
              const reqs = requestsByDay[key] || [];
              const isCurrentMonth = d.getMonth() === month;
              const todayCell = isToday(d);

              return (
                <div
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  className={`bg-background min-h-[80px] p-1 flex flex-col cursor-pointer transition-colors hover:bg-accent/50 ${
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

      <Dialog open={selectedDate !== null} onOpenChange={(open) => !open && setSelectedDate(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              {selectedDate && formatDateDisplay(selectedDate)}
            </DialogTitle>
          </DialogHeader>

          {selectedRequests.length === 0 ? (
            <div className="text-center py-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                Nenhum agendamento neste dia.
              </p>
              {canRequest && (
                <Button onClick={handleNewRequest} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Agendamento
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {selectedRequests.map((r) => (
                <div key={r.id} className="rounded-lg border p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold text-sm">{r.destination}</span>
                    </div>
                    <Badge className={statusBadgeClass[r.status]}>
                      {statusLabel[r.status]}
                    </Badge>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{r.reason}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="h-4 w-4 shrink-0" />
                      <span>{r.requesterName} ({r.requesterRa || "—"})</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4 shrink-0" />
                      <span>{r.sector}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>Saída: {r.departureTime}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>Retorno: {r.returnTime}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4 shrink-0" />
                      <span>{r.passengers} passageiro{r.passengers !== 1 ? "s" : ""}</span>
                    </div>
                  </div>

                  {r.notes && (
                    <div className="flex items-start gap-2 text-sm text-muted-foreground border-t pt-2">
                      <MessageSquare className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{r.notes}</span>
                    </div>
                  )}

                  {r.rejectionReason && (
                    <div className="flex items-start gap-2 text-sm text-destructive border-t pt-2">
                      <MessageSquare className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>Motivo da rejeição: {r.rejectionReason}</span>
                    </div>
                  )}
                </div>
              ))}

              {canRequest && (
                <Button onClick={handleNewRequest} variant="outline" className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Agendamento
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}