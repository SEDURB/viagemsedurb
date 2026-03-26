

# Substituir campo Setor por dropdown com setores agrupados

## Alterações

### 1. `src/pages/Register.tsx`
- Importar `Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue` de `@/components/ui/select`
- Substituir o `<Input>` do setor (linha 113) por um `<Select>` com grupos:
  - **SUBAD**: GA, GEAD, GESCONV, GFS, GPO, GRH
  - **SUBHAB**: GEACI, GEDES, GEHAB, GERF
  - **SUBURB**: GEOINFURB, GEPRO
  - **SUPES**: GAG, GEPES, GEPRE
- Cada `SelectGroup` terá um `SelectLabel` com o nome da subsecretaria
- Cada `SelectItem` terá o valor como sigla e texto como "SIGLA - Nome completo"
- Atualizar o `form.sector` via `onValueChange` em vez de `onChange`

### 2. `src/pages/UserManagement.tsx`
- Aplicar a mesma substituição no campo Setor do formulário de convite de usuário (linha ~107)

