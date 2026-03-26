import { useState } from "react";
import { mockUsers, type MockUser } from "@/data/mockData";
import type { UserRole } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Users, UserPlus, AlertCircle } from "lucide-react";

const roleLabel: Record<UserRole, string> = {
  admin: "Administrador",
  gestor: "Gestor",
  solicitante: "Solicitante",
};

const roleVariant: Record<UserRole, "default" | "secondary" | "outline"> = {
  admin: "default",
  gestor: "secondary",
  solicitante: "outline",
};

export default function UserManagement() {
  const [users, setUsers] = useState<MockUser[]>(mockUsers);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ ra: "", name: "", email: "", password: "", role: "" as string, sector: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.email.endsWith("@sedurb.es.gov.br")) {
      setError("Apenas e-mails com domínio @sedurb.es.gov.br são permitidos.");
      return;
    }

    if (!form.role) {
      setError("Selecione um perfil.");
      return;
    }
    if (form.password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (mockUsers.some((u) => u.ra === form.ra)) {
      setError("Este RA já está cadastrado.");
      return;
    }
    if (mockUsers.some((u) => u.email === form.email)) {
      setError("Este e-mail já está cadastrado.");
      return;
    }

    const newUser: MockUser = {
      id: crypto.randomUUID(),
      ra: form.ra,
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role as UserRole,
      sector: form.sector,
    };

    mockUsers.push(newUser);
    setUsers([...mockUsers]);
    setForm({ ra: "", name: "", email: "", password: "", role: "", sector: "" });
    setOpen(false);
    toast({ title: "Usuário convidado", description: `${newUser.name} foi adicionado como ${roleLabel[newUser.role]}.` });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Gestão de Usuários
          </h1>
          <p className="text-muted-foreground">{users.length} usuário(s) cadastrado(s).</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Convidar Usuário
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Convidar Novo Usuário</DialogTitle>
              <DialogDescription>Crie um acesso com perfil de Gestor ou Administrador.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label>RA (Registro Administrativo)</Label>
                <Input name="ra" value={form.ra} onChange={handleChange} placeholder="Ex: 12345" required />
              </div>
              <div className="space-y-2">
                <Label>Nome Completo</Label>
                <Input name="name" value={form.name} onChange={handleChange} placeholder="Nome do usuário" required />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input name="email" type="email" value={form.email} onChange={handleChange} placeholder="email@gov.br" required />
              </div>
              <div className="space-y-2">
                <Label>Setor</Label>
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
              <div className="space-y-2">
                <Label>Perfil</Label>
                <Select value={form.role} onValueChange={(v) => setForm((prev) => ({ ...prev, role: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar perfil" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gestor">Gestor</SelectItem>
                    <SelectItem value="admin">Administrador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Senha Temporária</Label>
                <Input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Mín. 6 caracteres" required />
              </div>
              <Button type="submit" className="w-full gap-2">
                <UserPlus className="h-4 w-4" />
                Convidar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Todos os Usuários</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>RA</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Setor</TableHead>
                <TableHead>Perfil</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-mono text-xs">{u.ra}</TableCell>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.sector}</TableCell>
                  <TableCell>
                    <Badge variant={roleVariant[u.role]}>{roleLabel[u.role]}</Badge>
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
