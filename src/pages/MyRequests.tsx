import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { VehicleRequest } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { ClipboardCheck, MapPin, Calendar, Users, Search, Pencil, Trash2 } from "lucide-react";

export default function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<VehicleRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [editingRequest, setEditingRequest] = useState<VehicleRequest | null>(null);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ destination: "", reason: "", passengers: "1", departureDate: "", departureTime: "", returnDate: "", returnTime: "" });

  const loadRequests = () => {
    if (!user) return;
    api.getRequestsByUser(user.id).then(setRequests).catch(() => {});
  };

  useEffect(loadRequests, [user]);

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
    const matchesSearch = !term || req.destination.toLowerCase().includes(term) || req.reason.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const openEdit = (req: VehicleRequest) => {
    setEditForm({
      destination: req.destination,
      reason: req.reason,
      passengers: String(req.passengers),
      departureDate: req.departureDate,
      departureTime: req.departureTime,
      returnDate: req.returnDate,
      returnTime: req.returnTime,
    });
    setEditingRequest(req);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRequest) return;
    try {
      await api.editRequest(editingRequest.id, {
        destination: editForm.destination,
        reason: editForm.reason,
        passengers: Number(editForm.passengers),
        departureDate: editForm.departureDate,
        departureTime: editForm.departureTime,
        returnDate: editForm.returnDate,
        returnTime: editForm.returnTime,
      });
      setEditingRequest(null);
      loadRequests();
      toast({ title: "Solicitação atualizada", description: "As alterações foram salvas." });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const handleCancel = async () => {
    if (!cancelingId) return;
    try {
      await api.deleteRequest(cancelingId);
      setCancelingId(null);
      loadRequests();
      toast({ title: "Solicitação cancelada", description: "A solicitação foi removida." });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por destino ou motivo..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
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

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground">Nenhuma solicitação encontrada.</p>
            </CardContent>
          </Card>
        ) : (
          filtered.map((req) => (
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
                {req.status === "pendente" && (
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="gap-1" onClick={() => openEdit(req)}>
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </Button>
                    <Button size="sm" variant="destructive" className="gap-1" onClick={() => setCancelingId(req.id)}>
                      <Trash2 className="h-3.5 w-3.5" /> Cancelar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingRequest} onOpenChange={(open) => !open && setEditingRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Solicitação</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-2">
              <Label>Destino</Label>
              <Input value={editForm.destination} onChange={(e) => setEditForm((f) => ({ ...f, destination: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label>Motivo</Label>
              <Textarea value={editForm.reason} onChange={(e) => setEditForm((f) => ({ ...f, reason: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label>Passageiros</Label>
              <Input type="number" min="1" value={editForm.passengers} onChange={(e) => setEditForm((f) => ({ ...f, passengers: e.target.value }))} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Data Saída</Label>
                <Input type="date" value={editForm.departureDate} onChange={(e) => setEditForm((f) => ({ ...f, departureDate: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label>Hora Saída</Label>
                <Input type="time" value={editForm.departureTime} onChange={(e) => setEditForm((f) => ({ ...f, departureTime: e.target.value }))} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Data Retorno</Label>
                <Input type="date" value={editForm.returnDate} onChange={(e) => setEditForm((f) => ({ ...f, returnDate: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label>Hora Retorno</Label>
                <Input type="time" value={editForm.returnTime} onChange={(e) => setEditForm((f) => ({ ...f, returnTime: e.target.value }))} required />
              </div>
            </div>
            <Button type="submit" className="w-full">Salvar Alterações</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cancel AlertDialog */}
      <AlertDialog open={!!cancelingId} onOpenChange={(open) => !open && setCancelingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar solicitação?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita. A solicitação será removida permanentemente.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancel}>Confirmar Cancelamento</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
