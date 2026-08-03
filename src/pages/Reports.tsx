import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import type { Vehicle, VehicleRequest } from "@/data/mockData";
import { BarChart3, Car, Building2 } from "lucide-react";

export default function Reports() {
  const [mockRequests, setRequests] = useState<VehicleRequest[]>([]);
  const [mockVehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    api.getRequests().then(setRequests).catch(() => {});
    api.getVehicles().then(setVehicles).catch(() => {});
  }, []);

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

  // Vehicle usage stats
  const vehicleUsage = mockVehicles.map((v) => {
    const trips = mockRequests.filter((r) => r.vehicleId === v.id && (r.status === "aprovada" || r.status === "concluida"));
    return { ...v, trips: trips.length };
  });

  // Department stats
  const sectors = Array.from(new Set(mockRequests.map((r) => r.sector)));
  const sectorStats = sectors.map((sector) => {
    const reqs = mockRequests.filter((r) => r.sector === sector);
    return {
      sector,
      total: reqs.length,
      approved: reqs.filter((r) => r.status === "aprovada" || r.status === "concluida").length,
      rejected: reqs.filter((r) => r.status === "rejeitada").length,
      pending: reqs.filter((r) => r.status === "pendente").length,
    };
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          Relatórios
        </h1>
        <p className="text-muted-foreground">Visualize dados consolidados do sistema.</p>
      </div>

      {/* Vehicle usage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Car className="h-5 w-5" />
            Uso por Veículo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Veículo</TableHead>
                <TableHead>Placa</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Viagens</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vehicleUsage.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="font-medium">{v.model}</TableCell>
                  <TableCell>{v.plate}</TableCell>
                  <TableCell>{v.type}</TableCell>
                  <TableCell>{v.trips}</TableCell>
                  <TableCell>
                    <Badge variant={v.status === "disponivel" ? "default" : v.status === "manutencao" ? "destructive" : "secondary"}>
                      {v.status === "disponivel" ? "Disponível" : v.status === "manutencao" ? "Manutenção" : "Em Uso"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Department stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Building2 className="h-5 w-5" />
            Solicitações por Setor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Setor</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Aprovadas</TableHead>
                <TableHead>Rejeitadas</TableHead>
                <TableHead>Pendentes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sectorStats.map((d) => (
                <TableRow key={d.sector}>
                  <TableCell className="font-medium">{d.sector}</TableCell>
                  <TableCell>{d.total}</TableCell>
                  <TableCell className="text-success">{d.approved}</TableCell>
                  <TableCell className="text-destructive">{d.rejected}</TableCell>
                  <TableCell>{d.pending}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Full request history */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Histórico Completo</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Solicitante</TableHead>
                <TableHead>Destino</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockRequests.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{new Date(r.departureDate).toLocaleDateString("pt-BR")}</TableCell>
                  <TableCell>{r.requesterName}</TableCell>
                  <TableCell>{r.destination}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[r.status]}>{statusLabel[r.status]}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
