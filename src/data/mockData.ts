import type { UserRole } from "@/contexts/AuthContext";

export interface MockUser {
  id: string;
  ra: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  sector: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  year: number;
  type: string;
  status: "disponivel" | "em_uso" | "manutencao";
}

export interface Driver {
  id: string;
  name: string;
  cnh: string;
  phone: string;
  status: "disponivel" | "em_viagem" | "indisponivel";
}

export interface VehicleRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  sector: string;
  destination: string;
  reason: string;
  passengers: number;
  departureDate: string;
  departureTime: string;
  returnDate: string;
  returnTime: string;
  status: "pendente" | "aprovada" | "rejeitada" | "concluida";
  vehicleId?: string;
  driverId?: string;
  notes?: string;
  rejectionReason?: string;
  createdAt: string;
}

export const mockUsers: MockUser[] = [
  { id: "1", ra: "RA-10001", name: "Carlos Silva", email: "admin@gov.br", password: "admin123", role: "admin", sector: "Administração" },
  { id: "2", ra: "RA-10002", name: "Maria Oliveira", email: "gestor@gov.br", password: "gestor123", role: "gestor", sector: "Gestão de Frota" },
  { id: "3", ra: "RA-10003", name: "João Santos", email: "solicitante@gov.br", password: "sol123", role: "solicitante", sector: "Secretaria de Educação" },
];

export const mockVehicles: Vehicle[] = [
  { id: "v1", plate: "GOV-1234", model: "Toyota Corolla", year: 2023, type: "Sedan", status: "disponivel" },
  { id: "v2", plate: "GOV-5678", model: "Chevrolet S10", year: 2022, type: "Pickup", status: "disponivel" },
  { id: "v3", plate: "GOV-9012", model: "Renault Master", year: 2021, type: "Van", status: "em_uso" },
  { id: "v4", plate: "GOV-3456", model: "Fiat Strada", year: 2023, type: "Pickup", status: "manutencao" },
  { id: "v5", plate: "GOV-7890", model: "VW Virtus", year: 2024, type: "Sedan", status: "disponivel" },
];

export const mockDrivers: Driver[] = [
  { id: "d1", name: "Pedro Almeida", cnh: "12345678900", phone: "(61) 99999-0001", status: "disponivel" },
  { id: "d2", name: "Ana Costa", cnh: "12345678901", phone: "(61) 99999-0002", status: "disponivel" },
  { id: "d3", name: "Roberto Lima", cnh: "12345678902", phone: "(61) 99999-0003", status: "em_viagem" },
  { id: "d4", name: "Fernanda Souza", cnh: "12345678903", phone: "(61) 99999-0004", status: "disponivel" },
];

export const mockRequests: VehicleRequest[] = [
  {
    id: "r1", requesterId: "3", requesterName: "João Santos", sector: "Secretaria de Educação",
    destination: "Escola Municipal do Planalto", reason: "Vistoria técnica nas instalações",
    passengers: 3, departureDate: "2026-03-26", departureTime: "08:00",
    returnDate: "2026-03-26", returnTime: "12:00", status: "pendente", createdAt: "2026-03-25",
  },
  {
    id: "r2", requesterId: "3", requesterName: "João Santos", sector: "Secretaria de Educação",
    destination: "Centro Administrativo", reason: "Reunião intersetorial",
    passengers: 2, departureDate: "2026-03-27", departureTime: "14:00",
    returnDate: "2026-03-27", returnTime: "17:00", status: "pendente", createdAt: "2026-03-24",
  },
  {
    id: "r3", requesterId: "3", requesterName: "João Santos", sector: "Secretaria de Educação",
    destination: "Almoxarifado Central", reason: "Retirada de material escolar",
    passengers: 1, departureDate: "2026-03-25", departureTime: "09:00",
    returnDate: "2026-03-25", returnTime: "11:00", status: "aprovada",
    vehicleId: "v3", driverId: "d3", createdAt: "2026-03-22",
  },
  {
    id: "r4", requesterId: "3", requesterName: "João Santos", sector: "Secretaria de Educação",
    destination: "Hospital Regional", reason: "Transporte de documentos",
    passengers: 1, departureDate: "2026-03-20", departureTime: "10:00",
    returnDate: "2026-03-20", returnTime: "12:00", status: "rejeitada",
    rejectionReason: "Nenhum veículo disponível na data solicitada", createdAt: "2026-03-18",
  },
  {
    id: "r5", requesterId: "3", requesterName: "João Santos", sector: "Secretaria de Educação",
    destination: "Secretaria de Saúde", reason: "Entrega de relatórios",
    passengers: 1, departureDate: "2026-03-15", departureTime: "14:00",
    returnDate: "2026-03-15", returnTime: "16:00", status: "concluida",
    vehicleId: "v1", driverId: "d1", createdAt: "2026-03-13",
  },
];
