import type { UserRole } from "@/contexts/AuthContext";

// Tipos compartilhados entre o front-end e a API (api/*.php).
// Os dados reais ficam no banco MySQL do WampServer.

export interface MockUser {
  id: string;
  ra: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  sector: string;
  mustChangePassword?: boolean;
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
  requesterRa?: string | null;
  sector: string;
  destination: string;
  reason: string;
  passengers: number;
  departureDate: string;
  departureTime: string;
  returnDate: string;
  returnTime: string;
  status: "pendente" | "aprovada" | "rejeitada" | "concluida";
  vehicleId?: string | null;
  driverId?: string | null;
  notes?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
}
