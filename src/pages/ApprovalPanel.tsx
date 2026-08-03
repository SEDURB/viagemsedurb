import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import type { Vehicle, Driver, VehicleRequest } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";
import { ClipboardCheck, CheckCircle, XCircle, Calendar, Users, Search } from "lucide-react";

export default function ApprovalPanel() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("pendente");
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [selectedDriver, setSelectedDriver] = useState<string>("");
  const [rejectionReason, setRejectionReason] = useState<string>("");

  const [requests, setRequests] = useState<VehicleRequest[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  const loadRequests = () => api.getRequests().then(setRequests).catch(() => {});

  useEffect(() => {
    loadRequests();
    api.getVehicles().then(setVehicles).catch(() => {});
    api.getDrivers().then(setDrivers).catch(() => {});
  }, []);

  const availableVehicles = vehicles.filter((v) => v.status === "disponivel");
  const availableDrivers = drivers.filter((d) => d.status === "disponivel");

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

  const filtered = requests.filter((req) => {
    const matchesStatus = statusFilter === "todos" || req.status === statusFilter;
    const term = searchTerm.toLowerCase();
    const matchesSearch = !term || req.destination.toLowerCase().includes(term) || req.requesterName.toLowerCase().includes(term) || req.sector.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const handleApprove = async (requestId: string) => {
    if (!selectedVehicle || !selectedDriver) {
      toast({ title: "Atenção", description: "Selecione um veículo e um motorista.", variant: "destructive" });
      return;
    }
    try {
      await api.approveRequest(requestId, selectedVehicle, selectedDriver);
      setSelectedVehicle("");
      setSelectedDriver("");
      loadRequests();
      toast({ title: "Solicitação Aprovada", description: "Veículo e motorista atribuídos com sucesso." });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const handleReject = async (requestId: string) => {
    if (!rejectionReason.trim()) {
      toast({ title: "Atenção", description: "Informe o motivo da rejeição.", variant: "destructive" });
      return;
    }
    try {
      await api.rejectRequest(requestId, rejectionReason);
      setRejectionReason("");
      loadRequests();
      toast({ title: "Solicitação Rejeitada", description: "A solicitação foi rejeitada." });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
          <ClipboardCheck className="h-6 w-6 text-primary" />
          Painel de Aprovação
        </h1>
        <p className="text-muted-foreground">
          {filtered.length} solicitação(ões) encontrada(s).
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por destino, solicitante ou setor..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os status</SelectItem>
            <SelectItem value="pendente">Pendente</SelectItem>
            <SelectItem value="aprovada">Aprovada</SelectItem>
            <SelectItem value="rejeitada">Rejeitada</SelectItem>
            <SelectItem value="concluida">Concluída</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-lg font-medium">Nenhuma solicitação encontrada</p>
            <p className="text-sm text-muted-foreground">Ajuste os filtros para ver mais resultados.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <Card key={req.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{req.destination}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Solicitante: <strong>{req.requesterName}</strong> — {req.sector}
                    </p>
                  </div>
                  <Badge variant={statusVariant[req.status]}>{statusLabel[req.status]}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{req.reason}</p>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(req.departureDate).toLocaleDateString("pt-BR")} {req.departureTime} → {new Date(req.returnDate).toLocaleDateString("pt-BR")} {req.returnTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {req.passengers} passageiro(s)
                  </span>
                </div>

                {req.status === "pendente" && (
                  <>
                    {/* Approve section */}
                    <div className="rounded-lg border p-4 space-y-3">
                      <p className="text-sm font-medium">Para aprovar, atribua um veículo e motorista:</p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Select onValueChange={setSelectedVehicle}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecionar Veículo" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableVehicles.map((v) => (
                              <SelectItem key={v.id} value={v.id}>
                                {v.model} — {v.plate}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select onValueChange={setSelectedDriver}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecionar Motorista" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableDrivers.map((d) => (
                              <SelectItem key={d.id} value={d.id}>
                                {d.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button className="gap-2" onClick={() => handleApprove(req.id)}>
                        <CheckCircle className="h-4 w-4" />
                        Aprovar
                      </Button>
                    </div>

                    {/* Reject section */}
                    <div className="rounded-lg border border-destructive/20 p-4 space-y-3">
                      <p className="text-sm font-medium">Para rejeitar, informe o motivo:</p>
                      <Textarea
                        placeholder="Motivo da rejeição"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                      />
                      <Button variant="destructive" className="gap-2" onClick={() => handleReject(req.id)}>
                        <XCircle className="h-4 w-4" />
                        Rejeitar
                      </Button>
                    </div>
                  </>
                )}

                {req.rejectionReason && (
                  <div className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">
                    <strong>Motivo da rejeição:</strong> {req.rejectionReason}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
