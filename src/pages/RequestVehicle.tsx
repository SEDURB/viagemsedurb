import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { CarFront, Send } from "lucide-react";

export default function RequestVehicle() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      await api.createRequest({
        requesterId: user.id,
        destination: form.destination,
        reason: form.reason,
        passengers: Number(form.passengers),
        departureDate: form.departureDate,
        departureTime: form.departureTime,
        returnDate: form.returnDate,
        returnTime: form.returnTime,
        notes: form.notes,
      });
      toast({
        title: "Solicitação enviada!",
        description: "Sua solicitação foi registrada e aguarda aprovação.",
      });
      navigate("/minhas-solicitacoes");
    } catch (err) {
      toast({
        title: "Erro ao enviar",
        description: err instanceof Error ? err.message : "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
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

            <Button type="submit" className="w-full gap-2" size="lg" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Enviando..." : "Enviar Solicitação"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
