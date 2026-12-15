import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatarMoedaBR, mascararMoedaBR, parseMoedaBR } from "@/lib/moeda";
import { terminaEm500 } from "@/lib/repasse";
import { aprovarPreco, type VeiculoCompleto } from "@/lib/repasse-dados";

export interface PrecoInlineProps {
  v: VeiculoCompleto;
  /** Texto editado (undefined = mostra o sugerido). Estado fica na tabela para a aprovação em lote usar o mesmo valor. */
  texto: string | undefined;
  onTexto: (t: string | undefined) => void;
}

/** Valor da linha para aprovação: editado ou, sem edição, o sugerido. */
export function valorDaLinha(v: VeiculoCompleto, texto: string | undefined): number | null {
  return texto === undefined ? v.preco_sugerido_atual : parseMoedaBR(texto);
}

/** Campo editável já preenchido com o sugerido + botão Aprovar na própria linha. */
export function PrecoInline({ v, texto, onTexto }: PrecoInlineProps) {
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: (preco: number) => aprovarPreco(v.id, preco),
    onSuccess: () => {
      const destino = v.status_atual === "PENDENTE ANÚNCIO" ? " — enviado para À anunciar" : "";
      toast.success(`${v.placa}: preço aprovado${destino}`);
      onTexto(undefined);
      qc.invalidateQueries({ queryKey: ["repasse"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const valor = valorDaLinha(v, texto);
  const invalido = !terminaEm500(valor);
  const enviar = () => { if (valor != null && !invalido) m.mutate(valor); };
  return (
    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
      <Input className="h-8 w-32 text-right" inputMode="numeric" value={texto ?? formatarMoedaBR(v.preco_sugerido_atual)}
        placeholder="Digite o preço" aria-label={`Preço de ${v.placa}`} aria-invalid={invalido} title={invalido ? "O preço deve terminar em R$ 500,00" : `Sugerido: ${formatarMoedaBR(v.preco_sugerido_atual)}`}
        onChange={(e) => onTexto(mascararMoedaBR(e.target.value))} onKeyDown={(e) => e.key === "Enter" && enviar()} />
      <Button size="sm" variant="outline" className="h-8" aria-label={`Aprovar preço de ${v.placa}`}
        disabled={valor == null || invalido || m.isPending} onClick={enviar}><Check className="h-4 w-4 mr-1" />Aprovar</Button>
    </div>
  );
}
