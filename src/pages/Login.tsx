import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import brasaoES from "@/assets/brasao-es.svg";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Lado do frame sorteado uma vez por acesso (esquerda ou direita).
  const [side] = useState<"left" | "right">(() => (Math.random() < 0.5 ? "left" : "right"));
  // Wallpapers de fundo (fotos em assets/img), com troca a cada 1 min.
  const [wallpapers, setWallpapers] = useState<string[]>([]);
  const [bgIndex, setBgIndex] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    api
      .getWallpapers()
      .then((list) => {
        if (!list || list.length === 0) return;
        const base = window.location.href.split("#")[0];
        const urls = list.map((p) => new URL(p, base).href);
        setWallpapers(urls);
        setBgIndex(Math.floor(Math.random() * urls.length));
        if (urls.length > 1) {
          interval = setInterval(() => {
            setBgIndex((i) => (i + 1) % urls.length);
          }, 60000);
        }
      })
      .catch(() => {});
    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  const hasWallpaper = wallpapers.length > 0;
  const currentUrl = hasWallpaper ? wallpapers[bgIndex] : null;

  // Pré-carrega a próxima imagem para a troca ser suave.
  useEffect(() => {
    if (wallpapers.length > 1) {
      const next = new Image();
      next.src = wallpapers[(bgIndex + 1) % wallpapers.length];
    }
  }, [bgIndex, wallpapers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate("/");
    } else {
      setError(result.error || "Credenciais inválidas. Verifique seu e-mail e senha.");
    }
  };

  return (
    <div
      className={cn(
        "relative flex min-h-screen items-center px-4",
        !hasWallpaper && "bg-gradient-to-br from-primary/10 via-background to-secondary/10",
        side === "left"
          ? "justify-center md:justify-start md:pl-[8%]"
          : "justify-center md:justify-end md:pr-[8%]",
      )}
    >
      {/* Fundo com wallpaper (fade suave) + overlay para legibilidade */}
      {hasWallpaper && (
        <div className="fixed inset-0 -z-10 bg-slate-900">
          <img
            key={currentUrl ?? ""}
            src={currentUrl ?? ""}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full animate-fade-in object-cover"
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
      )}

      <div className="w-full max-w-md animate-fade-in">
        {/* Logo / Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center rounded-2xl bg-white shadow-lg">
            <img
              src={brasaoES}
              alt="Brasão do Espírito Santo"
              className="h-24 w-24 object-contain"
            />
          </div>
          <h1
            className={cn(
              "font-heading text-2xl font-bold",
              hasWallpaper ? "text-white drop-shadow-lg" : "text-foreground",
            )}
          >
            Sistema de Agendamento de Veículos
          </h1>
          <p
            className={cn(
              "mt-1 text-sm",
              hasWallpaper ? "text-white/90 drop-shadow" : "text-muted-foreground",
            )}
          >
            Secretaria de Estado de Saneamento, Habitação e Desenvolvimento Urbano
          </p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-lg">Acesso ao Sistema</CardTitle>
            <CardDescription>Insira suas credenciais para continuar</CardDescription>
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
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Entrando..." : "Entrar"}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Não tem conta?{" "}
              <Link to="/cadastro" className="font-medium text-primary hover:underline">
                Cadastre-se
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
