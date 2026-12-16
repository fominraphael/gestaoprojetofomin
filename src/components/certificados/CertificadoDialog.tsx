import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cnpjCompleto, mascararCnpj, type Certificado } from "@/lib/certificados";
import type { CertificadoForm } from "./dados";

export interface CertificadoDialogProps {
  /** `null` = novo cadastro. */
  certificado: Certificado | null;
  salvando: boolean;
  onFechar: () => void;
  onSalvar: (form: CertificadoForm) => void;
}

export function CertificadoDialog({ certificado, salvando, onFechar, onSalvar }: CertificadoDialogProps) {
  const [form, setForm] = useState<CertificadoForm>({
    loja: certificado?.loja ?? "",
    cnpj: certificado?.cnpj ?? "",
    data_vencimento: certificado?.data_vencimento ?? "",
    ativo: certificado?.ativo ?? true,
  });

  const valido = form.loja.trim().length > 0 && cnpjCompleto(form.cnpj) && /^\d{4}-\d{2}-\d{2}$/.test(form.data_vencimento);

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{certificado ? "Editar certificado" : "Novo certificado"}</DialogTitle>
          <DialogDescription>Loja, CNPJ e data de vencimento do certificado digital.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (valido) onSalvar(form);
          }}
        >
          <div className="space-y-1">
            <Label htmlFor="cert-loja">Loja</Label>
            <Input id="cert-loja" value={form.loja} maxLength={120} autoFocus onChange={(e) => setForm({ ...form, loja: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="cert-cnpj">CNPJ</Label>
            <Input
              id="cert-cnpj"
              inputMode="numeric"
              placeholder="00.000.000/0000-00"
              value={form.cnpj}
              onChange={(e) => setForm({ ...form, cnpj: mascararCnpj(e.target.value) })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="cert-venc">Data de vencimento</Label>
            <Input id="cert-venc" type="date" value={form.data_vencimento} onChange={(e) => setForm({ ...form, data_vencimento: e.target.value })} />
          </div>
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <div>
              <Label htmlFor="cert-ativo">Ativo</Label>
              <p className="text-xs text-muted-foreground">Desativado não entra no aviso por e-mail.</p>
            </div>
            <Switch id="cert-ativo" checked={form.ativo} onCheckedChange={(ativo) => setForm({ ...form, ativo })} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onFechar}>Cancelar</Button>
            <Button type="submit" disabled={!valido || salvando}>Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
