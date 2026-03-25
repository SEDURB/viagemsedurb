import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { mockVehicles, mockDrivers, Vehicle, Driver } from "@/data/mockData";
import { toast } from "@/hooks/use-toast";
import { Truck, Plus, Car, Users, Search } from "lucide-react";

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
  const [vehicles] = useState<Vehicle[]>(mockVehicles);
  const [drivers] = useState<Driver[]>(mockDrivers);

  const [vehicleSearch, setVehicleSearch] = useState("");
  const [vehicleStatusFilter, setVehicleStatusFilter] = useState("todos");
  const [driverSearch, setDriverSearch] = useState("");
  const [driverStatusFilter, setDriverStatusFilter] = useState("todos");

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
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1"><Plus className="h-4 w-4" />Novo Veículo</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Cadastrar Veículo</DialogTitle></DialogHeader>
                  <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast({ title: "Veículo cadastrado!" }); }}>
                    <div className="space-y-2"><Label>Placa</Label><Input placeholder="ABC-1234" required /></div>
                    <div className="space-y-2"><Label>Modelo</Label><Input placeholder="Toyota Corolla" required /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2"><Label>Ano</Label><Input type="number" placeholder="2024" required /></div>
                      <div className="space-y-2">
                        <Label>Tipo</Label>
                        <Select><SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sedan">Sedan</SelectItem>
                            <SelectItem value="pickup">Pickup</SelectItem>
                            <SelectItem value="van">Van</SelectItem>
                            <SelectItem value="suv">SUV</SelectItem>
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum veículo encontrado.</TableCell></TableRow>
                  ) : filteredVehicles.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">{v.plate}</TableCell>
                      <TableCell>{v.model}</TableCell>
                      <TableCell>{v.year}</TableCell>
                      <TableCell>{v.type}</TableCell>
                      <TableCell><Badge variant={vehicleStatusVariant[v.status]}>{vehicleStatusLabel[v.status]}</Badge></TableCell>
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
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1"><Plus className="h-4 w-4" />Novo Motorista</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Cadastrar Motorista</DialogTitle></DialogHeader>
                  <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast({ title: "Motorista cadastrado!" }); }}>
                    <div className="space-y-2"><Label>Nome Completo</Label><Input placeholder="Nome do motorista" required /></div>
                    <div className="space-y-2"><Label>CNH</Label><Input placeholder="00000000000" required /></div>
                    <div className="space-y-2"><Label>Telefone</Label><Input placeholder="(61) 99999-0000" required /></div>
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDrivers.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Nenhum motorista encontrado.</TableCell></TableRow>
                  ) : filteredDrivers.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.name}</TableCell>
                      <TableCell>{d.cnh}</TableCell>
                      <TableCell>{d.phone}</TableCell>
                      <TableCell><Badge variant={driverStatusVariant[d.status]}>{driverStatusLabel[d.status]}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
