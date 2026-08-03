import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import type { Vehicle, Driver, VehicleRequest } from "@/data/mockData";
import {
  ClipboardList,
  CheckCircle2,
  XCircle,
  Clock,
  Car,
  Users,
  TrendingUp,
} from "lucide-react";
import MonthlyCalendar from "@/components/MonthlyCalendar";

export default function Dashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<VehicleRequest[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  useEffect(() => {
    api.getRequests().then(setRequests).catch(() => {});
    api.getVehicles().then(setVehicles).catch(() => {});
    api.getDrivers().then(setDrivers).catch(() => {});
  }, []);

  if (!user) return null;

  const pending = requests.filter((r) => r.status === "pendente").length;
  const approved = requests.filter((r) => r.status === "aprovada").length;
  const rejected = requests.filter((r) => r.status === "rejeitada").length;
  const completed = requests.filter((r) => r.status === "concluida").length;
  const availableVehicles = vehicles.filter((v) => v.status === "disponivel").length;
  const availableDrivers = drivers.filter((d) => d.status === "disponivel").length;

  const statCards = [
    { label: "Pendentes", value: pending, icon: Clock, color: "text-warning" },
    { label: "Aprovadas", value: approved, icon: CheckCircle2, color: "text-success" },
    { label: "Rejeitadas", value: rejected, icon: XCircle, color: "text-destructive" },
    { label: "Concluídas", value: completed, icon: TrendingUp, color: "text-info" },
  ];

  const recentRequests = requests.slice(0, 5);

  const statusLabel: Record<string, string> = {
    pendente: "Pendente",
    aprovada: "Aprovada",
    rejeitada: "Rejeitada",
    concluida: "Concluída",
  };

  const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    pendente: "outline",
    aprovada: "default",
    rejeitada: "destructive",
    concluida: "secondary",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          Olá, {user.name.split(" ")[0]}!
        </h1>
        <p className="text-muted-foreground">
          Veja o resumo do sistema de agendamento de veículos.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`rounded-lg bg-muted p-2.5 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Resumo de recursos (somente administrador) */}
      {user.role === "admin" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                <Car className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold">{availableVehicles}/{vehicles.length}</p>
                <p className="text-sm text-muted-foreground">Veículos Disponíveis</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-lg bg-secondary/10 p-2.5 text-secondary">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl font-bold">{availableDrivers}/{drivers.length}</p>
                <p className="text-sm text-muted-foreground">Motoristas Disponíveis</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Weekly Calendar */}
      <div className="overflow-x-auto">
        <MonthlyCalendar />
      </div>

      {/* Recent requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ClipboardList className="h-5 w-5" />
            Solicitações Recentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentRequests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{req.destination}</p>
                  <p className="text-xs text-muted-foreground">
                    {req.requesterName} · {new Date(req.departureDate).toLocaleDateString("pt-BR")} às {req.departureTime}
                  </p>
                </div>
                <Badge variant={statusVariant[req.status]}>
                  {statusLabel[req.status]}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
