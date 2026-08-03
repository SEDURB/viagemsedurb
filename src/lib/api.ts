import type { MockUser, Vehicle, Driver, VehicleRequest } from "@/data/mockData";

export type PublicUser = Omit<MockUser, "password">;

/**
 * Base da API. Como o app roda dentro de uma subpasta do WampServer
 * (ex.: http://servidor/viagemsedurb/) e usa rotas com "#", montamos o
 * caminho "api/" a partir da pasta atual, ignorando o hash da URL.
 */
const API_BASE = new URL("api/", window.location.href.split("#")[0]).href;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_BASE + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique se o WampServer está ativo.");
  }

  let data: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Resposta inválida do servidor.");
    }
  }

  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error: unknown }).error)
        : "Ocorreu um erro inesperado.";
    throw new Error(message);
  }
  return data as T;
}

const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "POST", body: JSON.stringify(body) });
const put = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "PUT", body: JSON.stringify(body) });
const del = <T>(path: string) => request<T>(path, { method: "DELETE" });

export const api = {
  // Wallpapers da tela de login (fotos em assets/img)
  getWallpapers: () => request<string[]>("wallpapers.php"),

  // Autenticação
  login: (email: string, password: string) =>
    post<PublicUser>("auth.php?action=login", { email, password }),
  register: (payload: { ra: string; name: string; email: string; password: string; sector: string }) =>
    post<PublicUser>("auth.php?action=register", payload),
  changePassword: (email: string, currentPassword: string, newPassword: string) =>
    post<PublicUser>("auth.php?action=change-password", { email, currentPassword, newPassword }),

  // Usuários
  getUsers: () => request<PublicUser[]>("users.php"),
  createUser: (payload: {
    ra: string; name: string; email: string; password: string; role: string; sector: string;
  }) => post<PublicUser>("users.php", payload),
  updateUser: (id: string, payload: {
    name: string; role: string; sector: string;
  }) => put<PublicUser>(`users.php?id=${encodeURIComponent(id)}`, payload),
  setUserPassword: (id: string, payload: { password: string; mustChangePassword: boolean }) =>
    put<PublicUser>(`users.php?id=${encodeURIComponent(id)}&action=password`, payload),
  deleteUser: (id: string) => del<{ success: boolean }>(`users.php?id=${encodeURIComponent(id)}`),

  // Veículos
  getVehicles: () => request<Vehicle[]>("vehicles.php"),
  createVehicle: (payload: { plate: string; model: string; year: number; type: string; status?: string }) =>
    post<Vehicle>("vehicles.php", payload),
  updateVehicle: (id: string, payload: { plate: string; model: string; year: number; type: string; status: string }) =>
    put<Vehicle>(`vehicles.php?id=${encodeURIComponent(id)}`, payload),
  deleteVehicle: (id: string) => del<{ success: boolean }>(`vehicles.php?id=${encodeURIComponent(id)}`),

  // Motoristas
  getDrivers: () => request<Driver[]>("drivers.php"),
  createDriver: (payload: { name: string; cnh: string; phone: string; status?: string }) =>
    post<Driver>("drivers.php", payload),
  updateDriver: (id: string, payload: { name: string; cnh: string; phone: string; status: string }) =>
    put<Driver>(`drivers.php?id=${encodeURIComponent(id)}`, payload),
  deleteDriver: (id: string) => del<{ success: boolean }>(`drivers.php?id=${encodeURIComponent(id)}`),

  // Solicitações
  getRequests: () => request<VehicleRequest[]>("requests.php"),
  getRequestsByUser: (requesterId: string) =>
    request<VehicleRequest[]>(`requests.php?requesterId=${encodeURIComponent(requesterId)}`),
  createRequest: (payload: {
    requesterId: string; destination: string; reason: string; passengers: number;
    departureDate: string; departureTime: string; returnDate: string; returnTime: string; notes?: string;
  }) => post<VehicleRequest>("requests.php", payload),
  editRequest: (id: string, payload: {
    destination: string; reason: string; passengers: number;
    departureDate: string; departureTime: string; returnDate: string; returnTime: string;
  }) => put<VehicleRequest>(`requests.php?id=${encodeURIComponent(id)}&action=edit`, payload),
  approveRequest: (id: string, vehicleId: string, driverId: string) =>
    put<VehicleRequest>(`requests.php?id=${encodeURIComponent(id)}&action=approve`, { vehicleId, driverId }),
  rejectRequest: (id: string, rejectionReason: string) =>
    put<VehicleRequest>(`requests.php?id=${encodeURIComponent(id)}&action=reject`, { rejectionReason }),
  deleteRequest: (id: string) => del<{ success: boolean }>(`requests.php?id=${encodeURIComponent(id)}`),
};
