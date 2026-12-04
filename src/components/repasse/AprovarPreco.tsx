import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mascararMoedaBR, parseMoedaBR } from "@/lib/moeda";
import { terminaEm500 } from "@/lib/repasse";
import { aprovarPreco, type VeiculoCompleto } from "@/lib/repasse-dados";

/** Aprovar o sugerido ou informar outro preço (sempre terminado em R$ 500). */
export function AprovarPreco({ v }: { v: VeiculoCompleto }) {
  const qc = useQueryClient();
  const [texto, setTexto] = useState("");
  const m = useMutation({
    mutationFn: (preco: number) => aprovarPreco(v.id, preco),
    onSuccess: () => { toast.success("Preço aprovado — veículo enviado para À anunciar"); setTexto(""); qc.invalidateQueries({ queryKey: ["repasse"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const valor = parseMoedaBR(texto);
  const invalido = texto !== "" && !terminaEm500(valor);
  return (
    <div className="space-y-2">
      <Button className="w-full" disabled={v.preco_sugerido_atual == null || m.isPending}
        onClick={() => v.preco_sugerido_atual != null && m.mutate(v.preco_sugerido_atual)}>
        Aprovar preço sugerido
      </Button>
      <div className="flex gap-2">
        <Input inputMode="numeric" placeholder="Outro preço (ex.: 28.500,00)" value={texto}
          onChange={(e) => setTexto(mascararMoedaBR(e.target.value))} aria-invalid={invalido} aria-label="Preço aprovado" />
        <Button variant="outline" disabled={!terminaEm500(valor) || m.isPending} onClick={() => valor != null && m.mutate(valor)}>
          Alterar e aprovar
        </Button>
      </div>
      {invalido && <p className="text-xs text-destructive">O preço deve terminar em R$ 500,00.</p>}
    </div>
  );
}
