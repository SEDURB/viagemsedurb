import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import { Vehicle, Driver } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";
import { Truck, Plus, Car, Users, Search, Pencil, Trash2 } from "lucide-react";

const vehicleStatusLabel: Record<string, string> = {
  disponivel: "Disponível",
  em_uso: "Em Uso",
  manutencao: "Manutenção",
};
const vehicleStatusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  disponivel: "default",
  em_uso: "secondary",
  manutencao: "destructive",
};
const driverStatusLabel: Record<string, string> = {
  disponivel: "Disponível",
  em_viagem: "Em Viagem",
  indisponivel: "Indisponível",
};
const driverStatusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  disponivel: "default",
  em_viagem: "secondary",
  indisponivel: "destructive",
};

export default function FleetManagement() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  const [vehicleSearch, setVehicleSearch] = useState("");
  const [vehicleStatusFilter, setVehicleStatusFilter] = useState("todos");
  const [driverSearch, setDriverSearch] = useState("");
  const [driverStatusFilter, setDriverStatusFilter] = useState("todos");

  // Formulários de cadastro
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const [driverOpen, setDriverOpen] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({ plate: "", model: "", year: "", type: "" });
  const [driverForm, setDriverForm] = useState({ name: "", cnh: "", phone: "" });

  // Edição / exclusão
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [vehicleEditForm, setVehicleEditForm] = useState({ plate: "", model: "", year: "", type: "", status: "disponivel" });
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [driverEditForm, setDriverEditForm] = useState({ name: "", cnh: "", phone: "", status: "disponivel" });
  const [deletingDriver, setDeletingDriver] = useState<Driver | null>(null);

  const loadVehicles = () => api.getVehicles().then(setVehicles).catch(() => {});
  const loadDrivers = () => api.getDrivers().then(setDrivers).catch(() => {});

  useEffect(() => {
    loadVehicles();
    loadDrivers();
  }, []);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createVehicle({
        plate: vehicleForm.plate,
        model: vehicleForm.model,
        year: Number(vehicleForm.year),
        type: vehicleForm.type,
      });
      setVehicleForm({ plate: "", model: "", year: "", type: "" });
      setVehicleOpen(false);
      loadVehicles();
      toast({ title: "Veículo cadastrado!" });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createDriver({ name: driverForm.name, cnh: driverForm.cnh, phone: driverForm.phone });
      setDriverForm({ name: "", cnh: "", phone: "" });
      setDriverOpen(false);
      loadDrivers();
      toast({ title: "Motorista cadastrado!" });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const openEditVehicle = (v: Vehicle) => {
    setVehicleEditForm({ plate: v.plate, model: v.model, year: String(v.year), type: v.type, status: v.status });
    setEditingVehicle(v);
  };

  const handleEditVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVehicle) return;
    try {
      await api.updateVehicle(editingVehicle.id, {
        plate: vehicleEditForm.plate,
        model: vehicleEditForm.model,
        year: Number(vehicleEditForm.year),
        type: vehicleEditForm.type,
        status: vehicleEditForm.status,
      });
      setEditingVehicle(null);
      loadVehicles();
      toast({ title: "Veículo atualizado!" });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const handleDeleteVehicle = async () => {
    if (!deletingVehicle) return;
    try {
      await api.deleteVehicle(deletingVehicle.id);
      setDeletingVehicle(null);
      loadVehicles();
      toast({ title: "Veículo excluído." });
    } catch (err) {
      setDeletingVehicle(null);
      toast({ title: "Não foi possível excluir", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const openEditDriver = (d: Driver) => {
    setDriverEditForm({ name: d.name, cnh: d.cnh, phone: d.phone, status: d.status });
    setEditingDriver(d);
  };

  const handleEditDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDriver) return;
    try {
      await api.updateDriver(editingDriver.id, {
        name: driverEditForm.name,
        cnh: driverEditForm.cnh,
        phone: driverEditForm.phone,
        status: driverEditForm.status,
      });
      setEditingDriver(null);
      loadDrivers();
      toast({ title: "Motorista atualizado!" });
    } catch (err) {
      toast({ title: "Erro", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const handleDeleteDriver = async () => {
    if (!deletingDriver) return;
    try {
      await api.deleteDriver(deletingDriver.id);
      setDeletingDriver(null);
      loadDrivers();
      toast({ title: "Motorista excluído." });
    } catch (err) {
      setDeletingDriver(null);
      toast({ title: "Não foi possível excluir", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    const matchesStatus = vehicleStatusFilter === "todos" || v.status === vehicleStatusFilter;
    const term = vehicleSearch.toLowerCase();
    const matchesSearch = !term || v.plate.toLowerCase().includes(term) || v.model.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const filteredDrivers = drivers.filter((d) => {
    const matchesStatus = driverStatusFilter === "todos" || d.status === driverStatusFilter;
    const term = driverSearch.toLowerCase();
    const matchesSearch = !term || d.name.toLowerCase().includes(term) || d.cnh.includes(term);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
          <Truck className="h-6 w-6 text-primary" />
          Gestão de Frota
        </h1>
        <p className="text-muted-foreground">Gerencie veículos e motoristas da frota.</p>
      </div>

      <Tabs defaultValue="vehicles">
        <TabsList>
          <TabsTrigger value="vehicles" className="gap-2"><Car className="h-4 w-4" />Veículos</TabsTrigger>
          <TabsTrigger value="drivers" className="gap-2"><Users className="h-4 w-4" />Motoristas</TabsTrigger>
        </TabsList>

        <TabsContent value="vehicles" className="mt-4 space-y-4">
          {/* Vehicle Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Buscar por placa ou modelo..." value={vehicleSearch} onChange={(e) => setVehicleSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={vehicleStatusFilter} onValueChange={setVehicleStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os status</SelectItem>
                <SelectItem value="disponivel">Disponível</SelectItem>
                <SelectItem value="em_uso">Em Uso</SelectItem>
                <SelectItem value="manutencao">Manutenção</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Veículos Cadastrados ({filteredVehicles.length})</CardTitle>
              <Dialog open={vehicleOpen} onOpenChange={setVehicleOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1"><Plus className="h-4 w-4" />Novo Veículo</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Cadastrar Veículo</DialogTitle></DialogHeader>
                  <form className="space-y-4" onSubmit={handleAddVehicle}>
                    <div className="space-y-2"><Label>Placa</Label><Input placeholder="ABC-1234" value={vehicleForm.plate} onChange={(e) => setVehicleForm((f) => ({ ...f, plate: e.target.value }))} required /></div>
                    <div className="space-y-2"><Label>Modelo</Label><Input placeholder="Toyota Corolla" value={vehicleForm.model} onChange={(e) => setVehicleForm((f) => ({ ...f, model: e.target.value }))} required /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2"><Label>Ano</Label><Input type="number" placeholder="2024" value={vehicleForm.year} onChange={(e) => setVehicleForm((f) => ({ ...f, year: e.target.value }))} required /></div>
                      <div className="space-y-2">
                        <Label>Tipo</Label>
                        <Select value={vehicleForm.type} onValueChange={(v) => setVehicleForm((f) => ({ ...f, type: v }))}>
                          <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Sedan">Sedan</SelectItem>
                            <SelectItem value="Pickup">Pickup</SelectItem>
                            <SelectItem value="Van">Van</SelectItem>
                            <SelectItem value="SUV">SUV</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button type="submit" className="w-full">Cadastrar</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Placa</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Ano</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Nenhum veículo encontrado.</TableCell></TableRow>
                  ) : filteredVehicles.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">{v.plate}</TableCell>
                      <TableCell>{v.model}</TableCell>
                      <TableCell>{v.year}</TableCell>
                      <TableCell>{v.type}</TableCell>
                      <TableCell><Badge variant={vehicleStatusVariant[v.status]}>{vehicleStatusLabel[v.status]}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEditVehicle(v)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeletingVehicle(v)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drivers" className="mt-4 space-y-4">
          {/* Driver Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Buscar por nome ou CNH..." value={driverSearch} onChange={(e) => setDriverSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={driverStatusFilter} onValueChange={setDriverStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os status</SelectItem>
                <SelectItem value="disponivel">Disponível</SelectItem>
                <SelectItem value="em_viagem">Em Viagem</SelectItem>
                <SelectItem value="indisponivel">Indisponível</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Motoristas Cadastrados ({filteredDrivers.length})</CardTitle>
              <Dialog open={driverOpen} onOpenChange={setDriverOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1"><Plus className="h-4 w-4" />Novo Motorista</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Cadastrar Motorista</DialogTitle></DialogHeader>
                  <form className="space-y-4" onSubmit={handleAddDriver}>
                    <div className="space-y-2"><Label>Nome Completo</Label><Input placeholder="Nome do motorista" value={driverForm.name} onChange={(e) => setDriverForm((f) => ({ ...f, name: e.target.value }))} required /></div>
                    <div className="space-y-2"><Label>CNH</Label><Input placeholder="00000000000" value={driverForm.cnh} onChange={(e) => setDriverForm((f) => ({ ...f, cnh: e.target.value }))} required /></div>
                    <div className="space-y-2"><Label>Telefone</Label><Input placeholder="(27) 99999-0000" value={driverForm.phone} onChange={(e) => setDriverForm((f) => ({ ...f, phone: e.target.value }))} required /></div>
                    <Button type="submit" className="w-full">Cadastrar</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>CNH</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDrivers.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum motorista encontrado.</TableCell></TableRow>
                  ) : filteredDrivers.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.name}</TableCell>
                      <TableCell>{d.cnh}</TableCell>
                      <TableCell>{d.phone}</TableCell>
                      <TableCell><Badge variant={driverStatusVariant[d.status]}>{driverStatusLabel[d.status]}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEditDriver(d)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeletingDriver(d)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Editar veículo */}
      <Dialog open={!!editingVehicle} onOpenChange={(open) => !open && setEditingVehicle(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar Veículo</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={handleEditVehicle}>
            <div className="space-y-2"><Label>Placa</Label><Input value={vehicleEditForm.plate} onChange={(e) => setVehicleEditForm((f) => ({ ...f, plate: e.target.value }))} required /></div>
            <div className="space-y-2"><Label>Modelo</Label><Input value={vehicleEditForm.model} onChange={(e) => setVehicleEditForm((f) => ({ ...f, model: e.target.value }))} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Ano</Label><Input type="number" value={vehicleEditForm.year} onChange={(e) => setVehicleEditForm((f) => ({ ...f, year: e.target.value }))} required /></div>
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select value={vehicleEditForm.type} onValueChange={(v) => setVehicleEditForm((f) => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sedan">Sedan</SelectItem>
                    <SelectItem value="Pickup">Pickup</SelectItem>
                    <SelectItem value="Van">Van</SelectItem>
                    <SelectItem value="SUV">SUV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={vehicleEditForm.status} onValueChange={(v) => setVehicleEditForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="disponivel">Disponível</SelectItem>
                  <SelectItem value="em_uso">Em Uso</SelectItem>
                  <SelectItem value="manutencao">Manutenção</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">Salvar Alterações</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Editar motorista */}
      <Dialog open={!!editingDriver} onOpenChange={(open) => !open && setEditingDriver(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar Motorista</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={handleEditDriver}>
            <div className="space-y-2"><Label>Nome Completo</Label><Input value={driverEditForm.name} onChange={(e) => setDriverEditForm((f) => ({ ...f, name: e.target.value }))} required /></div>
            <div className="space-y-2"><Label>CNH</Label><Input value={driverEditForm.cnh} onChange={(e) => setDriverEditForm((f) => ({ ...f, cnh: e.target.value }))} required /></div>
            <div className="space-y-2"><Label>Telefone</Label><Input value={driverEditForm.phone} onChange={(e) => setDriverEditForm((f) => ({ ...f, phone: e.target.value }))} required /></div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={driverEditForm.status} onValueChange={(v) => setDriverEditForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="disponivel">Disponível</SelectItem>
                  <SelectItem value="em_viagem">Em Viagem</SelectItem>
                  <SelectItem value="indisponivel">Indisponível</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">Salvar Alterações</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Excluir veículo */}
      <AlertDialog open={!!deletingVehicle} onOpenChange={(open) => !open && setDeletingVehicle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir veículo?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingVehicle && `${deletingVehicle.model} (${deletingVehicle.plate}) será removido. Esta ação não pode ser desfeita.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteVehicle}>Confirmar Exclusão</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Excluir motorista */}
      <AlertDialog open={!!deletingDriver} onOpenChange={(open) => !open && setDeletingDriver(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir motorista?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingDriver && `${deletingDriver.name} será removido. Esta ação não pode ser desfeita.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteDriver}>Confirmar Exclusão</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
