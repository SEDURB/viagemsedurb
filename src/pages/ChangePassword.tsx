import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { AlertCircle, KeyRound } from "lucide-react";

export default function ChangePassword() {
  const { user, markPasswordChanged } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.next.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (form.next !== form.confirm) {
      setError("A confirmação não coincide com a nova senha.");
      return;
    }
    if (!user) return;

    setLoading(true);
    try {
      await api.changePassword(user.email, form.current, form.next);
      markPasswordChanged();
      toast({ title: "Senha alterada", description: "Sua nova senha foi salva com sucesso." });
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível alterar a senha.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md animate-fade-in">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
          <KeyRound className="h-6 w-6 text-primary" />
          Alterar Senha
        </h1>
        <p className="text-muted-foreground">Defina uma nova senha para sua conta.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Nova Senha</CardTitle>
          <CardDescription>
            {user?.mustChangePassword
              ? "Informe a senha temporária fornecida pelo administrador e escolha uma nova para continuar."
              : "Informe sua senha atual e escolha uma nova."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="current">Senha Atual</Label>
              <Input id="current" name="current" type="password" value={form.current} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next">Nova Senha</Label>
              <Input id="next" name="next" type="password" value={form.next} onChange={handleChange} placeholder="Mín. 6 caracteres" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirmar Nova Senha</Label>
              <Input id="confirm" name="confirm" type="password" value={form.confirm} onChange={handleChange} required />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "Salvando..." : "Salvar Nova Senha"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
