import { Badge } from "@/components/ui/badge";
import { mockRequests } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipboardCheck, MapPin, Calendar, Users } from "lucide-react";

export default function MyRequests() {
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
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
          <ClipboardCheck className="h-6 w-6 text-primary" />
          Minhas Solicitações
        </h1>
        <p className="text-muted-foreground">Acompanhe o status das suas solicitações de veículo.</p>
      </div>

      <div className="space-y-4">
        {mockRequests.map((req) => (
          <Card key={req.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">{req.destination}</CardTitle>
                <Badge variant={statusVariant[req.status]}>{statusLabel[req.status]}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-muted-foreground">{req.reason}</p>
              <div className="flex flex-wrap gap-4 text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(req.departureDate).toLocaleDateString("pt-BR")} {req.departureTime}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  Retorno: {new Date(req.returnDate).toLocaleDateString("pt-BR")} {req.returnTime}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {req.passengers} passageiro(s)
                </span>
              </div>
              {req.rejectionReason && (
                <div className="mt-2 rounded-md bg-destructive/10 p-2 text-sm text-destructive">
                  <strong>Motivo da rejeição:</strong> {req.rejectionReason}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
