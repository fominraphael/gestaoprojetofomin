import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mascararMoedaBR, parseMoedaBR } from "@/lib/moeda";
import { terminaEm500 } from "@/lib/repasse";
import { aprovarPreco, type VeiculoCompleto } from "@/lib/repasse-dados";
import { moeda } from "./formatos";

/** Edição rápida na listagem: Enter/✓ aprova o valor digitado, ou o sugerido se o campo estiver vazio. */
export function PrecoInline({ v }: { v: VeiculoCompleto }) {
  const qc = useQueryClient();
  const [texto, setTexto] = useState("");
  const m = useMutation({
    mutationFn: (preco: number) => aprovarPreco(v.id, preco),
    onSuccess: () => { toast.success(`${v.placa}: preço aprovado — enviado para À anunciar`); setTexto(""); qc.invalidateQueries({ queryKey: ["repasse"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const valor = texto ? parseMoedaBR(texto) : v.preco_sugerido_atual;
  const invalido = texto !== "" && !terminaEm500(valor);
  const enviar = () => { if (valor != null && (texto === "" || terminaEm500(valor))) m.mutate(valor); };
  return (
    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
      <Input className="h-8 w-28 text-right" inputMode="numeric" placeholder={moeda(v.preco_sugerido_atual)} value={texto}
        aria-label={`Preço de ${v.placa}`} aria-invalid={invalido} title={invalido ? "O preço deve terminar em R$ 500,00" : "Vazio = aprovar o sugerido"}
        onChange={(e) => setTexto(mascararMoedaBR(e.target.value))} onKeyDown={(e) => e.key === "Enter" && enviar()} />
      <Button size="icon" variant="outline" className="h-8 w-8" aria-label={`Aprovar preço de ${v.placa}`}
        disabled={valor == null || invalido || m.isPending} onClick={enviar}><Check className="h-4 w-4" /></Button>
    </div>
  );
}
