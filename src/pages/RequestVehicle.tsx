import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { CarFront, Send } from "lucide-react";

export default function RequestVehicle() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const prefillDate = searchParams.get("date") || "";
  const [form, setForm] = useState({
    destination: "",
    reason: "",
    passengers: "1",
    departureDate: prefillDate,
    departureTime: "",
    returnDate: prefillDate,
    returnTime: "",
    notes: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Solicitação enviada!",
      description: "Sua solicitação foi registrada e aguarda aprovação.",
    });
    setForm({
      destination: "",
      reason: "",
      passengers: "1",
      departureDate: "",
      departureTime: "",
      returnDate: "",
      returnTime: "",
      notes: "",
    });
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-in">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
          <CarFront className="h-6 w-6 text-primary" />
          Solicitar Veículo
        </h1>
        <p className="text-muted-foreground">
          Preencha o formulário para solicitar um veículo.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Nova Solicitação</CardTitle>
          <CardDescription>
            Solicitante: {user?.name} — {user?.sector}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="destination">Destino *</Label>
              <Input
                id="destination"
                name="destination"
                value={form.destination}
                onChange={handleChange}
                placeholder="Ex: Escola Municipal do Planalto"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Motivo da Solicitação *</Label>
              <Textarea
                id="reason"
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="Descreva o motivo da viagem"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="passengers">Número de Passageiros *</Label>
              <Input
                id="passengers"
                name="passengers"
                type="number"
                min="1"
                max="20"
                value={form.passengers}
                onChange={handleChange}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="departureDate">Data de Saída *</Label>
                <Input
                  id="departureDate"
                  name="departureDate"
                  type="date"
                  value={form.departureDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="departureTime">Horário de Saída *</Label>
                <Input
                  id="departureTime"
                  name="departureTime"
                  type="time"
                  value={form.departureTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="returnDate">Data de Retorno *</Label>
                <Input
                  id="returnDate"
                  name="returnDate"
                  type="date"
                  value={form.returnDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="returnTime">Horário de Retorno *</Label>
                <Input
                  id="returnTime"
                  name="returnTime"
                  type="time"
                  value={form.returnTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Observações</Label>
              <Textarea
                id="notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Informações adicionais (opcional)"
              />
            </div>

            <Button type="submit" className="w-full gap-2" size="lg">
              <Send className="h-4 w-4" />
              Enviar Solicitação
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
