import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, UserPlus } from "lucide-react";
import brasaoES from "@/assets/brasao-es.svg";

export default function Register() {
  const [form, setForm] = useState({ ra: "", name: "", email: "", password: "", confirmPassword: "", sector: "" });
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.email.endsWith("@sedurb.es.gov.br")) {
      setError("Apenas e-mails com domínio @sedurb.es.gov.br são permitidos.");
      return;
    }

    if (form.password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);
    const result = await register(form.ra, form.name, form.email, form.password, form.sector);
    setLoading(false);
    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.error || "Erro ao criar conta.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10 px-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-2xl bg-white shadow-lg">
            <img src={brasaoES} alt="Brasão do Espírito Santo" className="h-24 w-24 object-contain" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Criar Conta</h1>
          <p className="mt-1 text-sm text-muted-foreground">Cadastre-se como solicitante de veículos</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-lg flex items-center justify-center gap-2">
              <UserPlus className="h-5 w-5" />
              Novo Cadastro
            </CardTitle>
            <CardDescription>Preencha seus dados para acessar o sistema</CardDescription>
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
                <Label htmlFor="ra">RA (Registro Administrativo)</Label>
                <Input
                  id="ra"
                  name="ra"
                  value={form.ra}
                  onChange={handleChange}
                  placeholder="Ex: 12345"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo</Label>
                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Seu nome completo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Seu email completo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sector">Setor</Label>
                <Select value={form.sector} onValueChange={(v) => setForm((prev) => ({ ...prev, sector: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o setor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>SUBAD</SelectLabel>
                      <SelectItem value="GA">GA - Grupo de Administração</SelectItem>
                      <SelectItem value="GEAD">GEAD - Gerência Administrativa</SelectItem>
                      <SelectItem value="GESCONV">GESCONV - Gerência de Gestão de Convênios</SelectItem>
                      <SelectItem value="GFS">GFS - Grupo Financeiro Setorial</SelectItem>
                      <SelectItem value="GPO">GPO - Grupo de Planejamento e Orçamento</SelectItem>
                      <SelectItem value="GRH">GRH - Grupo de Recursos Humanos</SelectItem>
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>SUBHAB</SelectLabel>
                      <SelectItem value="GEACI">GEACI - Gerência de Administração da Carteira Imobiliária</SelectItem>
                      <SelectItem value="GEDES">GEDES - Gerência Desenvolvimento Social</SelectItem>
                      <SelectItem value="GEHAB">GEHAB - Gerência de Habitação</SelectItem>
                      <SelectItem value="GERF">GERF - Gerência de Regularização Fundiária</SelectItem>
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>SUBURB</SelectLabel>
                      <SelectItem value="GEOINFURB">GEOINFURB - Gerência de Obras de Infraestrutura Urbana</SelectItem>
                      <SelectItem value="GEPRO">GEPRO - Gerência de Projetos e Programas Urbanos</SelectItem>
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>SUPES</SelectLabel>
                      <SelectItem value="GAG">GAG - Gerência de Apoio à Governança Regional</SelectItem>
                      <SelectItem value="GEPES">GEPES - Gerência de Política Estadual de Saneamento</SelectItem>
                      <SelectItem value="GEPRE">GEPRE - Gerência de Estudo e Pesquisas Regionais</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Mín. 6 caracteres"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Senha</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repita a senha"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full gap-2" size="lg" disabled={loading}>
                <UserPlus className="h-4 w-4" />
                {loading ? "Criando..." : "Criar Conta"}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Já tem conta?{" "}
              <Link to="/" className="font-medium text-primary hover:underline">
                Entrar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
