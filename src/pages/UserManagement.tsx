import { useEffect, useState } from "react";
import { api, type PublicUser } from "@/lib/api";
import type { UserRole } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { Users, UserPlus, AlertCircle, Pencil, Trash2, KeyRound } from "lucide-react";

const roleLabel: Record<UserRole, string> = {
  admin: "Administrador",
  solicitante: "Solicitante",
};

const roleVariant: Record<UserRole, "default" | "secondary" | "outline"> = {
  admin: "default",
  solicitante: "outline",
};

// Opções de setor reutilizadas nos formulários de convite e edição.
function SectorOptions() {
  return (
    <>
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
    </>
  );
}

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ ra: "", name: "", email: "", password: "", role: "" as string, sector: "" });

  // Edição / exclusão
  const [editingUser, setEditingUser] = useState<PublicUser | null>(null);
  const [editForm, setEditForm] = useState({ name: "", role: "solicitante" as string, sector: "" });
  const [editError, setEditError] = useState("");
  const [deletingUser, setDeletingUser] = useState<PublicUser | null>(null);

  // Alteração de senha pelo administrador
  const [passwordUser, setPasswordUser] = useState<PublicUser | null>(null);
  const [passwordForm, setPasswordForm] = useState({ password: "", confirm: "", mustChange: true });
  const [passwordError, setPasswordError] = useState("");

  const loadUsers = () => api.getUsers().then(setUsers).catch(() => {});

  useEffect(() => {
    loadUsers();
  }, []);

  const openEdit = (u: PublicUser) => {
    setEditError("");
    setEditForm({ name: u.name, role: u.role, sector: u.sector });
    setEditingUser(u);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError("");
    if (!editingUser) return;
    try {
      await api.updateUser(editingUser.id, {
        name: editForm.name,
        role: editForm.role,
        sector: editForm.sector,
      });
      setEditingUser(null);
      loadUsers();
      toast({ title: "Usuário atualizado", description: `As alterações de ${editForm.name} foram salvas.` });
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Erro ao salvar alterações.");
    }
  };

  const openPassword = (u: PublicUser) => {
    setPasswordError("");
    setPasswordForm({ password: "", confirm: "", mustChange: true });
    setPasswordUser(u);
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (!passwordUser) return;
    if (passwordForm.password.length < 6) {
      setPasswordError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (passwordForm.password !== passwordForm.confirm) {
      setPasswordError("A confirmação não coincide com a senha.");
      return;
    }
    try {
      await api.setUserPassword(passwordUser.id, {
        password: passwordForm.password,
        mustChangePassword: passwordForm.mustChange,
      });
      setPasswordUser(null);
      loadUsers();
      toast({ title: "Senha alterada", description: `A senha de ${passwordUser.name} foi redefinida.` });
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Erro ao alterar a senha.");
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    try {
      await api.deleteUser(deletingUser.id);
      setDeletingUser(null);
      loadUsers();
      toast({ title: "Usuário excluído." });
    } catch (err) {
      setDeletingUser(null);
      toast({ title: "Não foi possível excluir", description: err instanceof Error ? err.message : "Tente novamente.", variant: "destructive" });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleInvite = async (e: React.FormEvent) => {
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

    try {
      const newUser = await api.createUser({
        ra: form.ra,
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        sector: form.sector,
      });
      setForm({ ra: "", name: "", email: "", password: "", role: "", sector: "" });
      setOpen(false);
      loadUsers();
      toast({ title: "Usuário convidado", description: `${newUser.name} foi adicionado como ${roleLabel[newUser.role]}.` });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao convidar usuário.");
    }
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
              <DialogDescription>Crie um acesso com perfil de Administrador ou Solicitante.</DialogDescription>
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
                    <SectorOptions />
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
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="solicitante">Solicitante</SelectItem>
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
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-mono text-xs">{u.ra}</TableCell>
                  <TableCell className="font-medium">
                    {u.name}
                    {u.mustChangePassword && (
                      <Badge variant="outline" className="ml-2 text-xs">troca de senha pendente</Badge>
                    )}
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.sector}</TableCell>
                  <TableCell>
                    <Badge variant={roleVariant[u.role]}>{roleLabel[u.role]}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8" title="Alterar senha" onClick={() => openPassword(u)}>
                        <KeyRound className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" title="Editar" onClick={() => openEdit(u)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {currentUser?.id !== u.id && (
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeletingUser(u)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Editar usuário */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuário</DialogTitle>
            <DialogDescription>{editingUser?.email}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            {editError && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {editError}
              </div>
            )}
            <div className="space-y-2">
              <Label>Nome Completo</Label>
              <Input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label>Setor</Label>
              <Select value={editForm.sector} onValueChange={(v) => setEditForm((f) => ({ ...f, sector: v }))}>
                <SelectTrigger><SelectValue placeholder="Selecione o setor" /></SelectTrigger>
                <SelectContent>
                  <SectorOptions />
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Perfil</Label>
              <Select value={editForm.role} onValueChange={(v) => setEditForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrador</SelectItem>
                  <SelectItem value="solicitante">Solicitante</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">Salvar Alterações</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Alterar senha */}
      <Dialog open={!!passwordUser} onOpenChange={(open) => !open && setPasswordUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Alterar senha</DialogTitle>
            <DialogDescription>{passwordUser?.email}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSetPassword} className="space-y-4">
            {passwordError && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {passwordError}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="newPassword">Senha</Label>
              <Input
                id="newPassword"
                type="password"
                value={passwordForm.password}
                onChange={(e) => setPasswordForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="Mín. 6 caracteres"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar a senha</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={passwordForm.confirm}
                onChange={(e) => setPasswordForm((f) => ({ ...f, confirm: e.target.value }))}
                required
              />
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="mustChange"
                checked={passwordForm.mustChange}
                onCheckedChange={(v) => setPasswordForm((f) => ({ ...f, mustChange: v === true }))}
              />
              <div className="grid gap-1 leading-none">
                <Label htmlFor="mustChange" className="cursor-pointer">É preciso alterar a senha</Label>
                <p className="text-xs text-muted-foreground">
                  Ao marcar, o usuário será obrigado a definir a própria senha no próximo acesso.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPasswordUser(null)}>Cancelar</Button>
              <Button type="submit">OK</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Excluir usuário */}
      <AlertDialog open={!!deletingUser} onOpenChange={(open) => !open && setDeletingUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingUser && `${deletingUser.name} (${deletingUser.email}) perderá o acesso ao sistema. Esta ação não pode ser desfeita.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Confirmar Exclusão</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
