import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calcularIndicadores, hojeSaoPaulo, type VeiculoRepasse } from "@/lib/repasse";

function Cartao({ titulo, valor }: { titulo: string; valor: number }) {
  return (
    <Card><CardContent className="p-4">
      <p className="text-xs text-muted-foreground">{titulo}</p>
      <p className="text-2xl font-semibold">{valor.toLocaleString("pt-BR")}</p>
    </CardContent></Card>
  );
}

function Lista({ titulo, itens }: { titulo: string; itens: { chave: string; n: number; pct?: number }[] }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-2"><CardTitle className="text-sm">{titulo}</CardTitle></CardHeader>
      <CardContent className="p-4 pt-0 space-y-1 text-sm">
        {itens.map((i) => (
          <div key={i.chave} className="flex justify-between gap-2">
            <span className="text-muted-foreground">{i.chave}</span>
            <span className="font-medium">{i.n}{i.pct != null && <span className="text-muted-foreground font-normal"> · {i.pct.toFixed(1)}%</span>}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/** Indicadores iniciais — sempre calculados sobre a lista já filtrada. */
export function IndicadoresRepasse({ veiculos }: { veiculos: VeiculoRepasse[] }) {
  const ind = calcularIndicadores(veiculos, hojeSaoPaulo());
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <Cartao titulo="Veículos REPASSE em estoque" valor={ind.total} />
        <Cartao titulo="Pendentes de anúncio" valor={ind.pendentesAnuncio} />
        <Cartao titulo="Preço sugerido não aprovado" valor={ind.sugeridoNaoAprovado} />
        <Cartao titulo="À anunciar" valor={ind.aAnunciar} />
        <Cartao titulo="Anunciados hoje" valor={ind.anunciadosHoje} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Lista titulo="Por status" itens={ind.porStatus} />
        <Lista titulo="Por classificação" itens={ind.porClasse} />
        <Lista titulo="Por dias em estoque" itens={ind.porFaixaDias} />
      </div>
    </div>
  );
}
