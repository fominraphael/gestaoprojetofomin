import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Item {
  loja: string
  cnpj: string
  vencimento: string
  /** 0 = vence hoje. */
  dias: number
}

interface Props {
  data?: string
  certificados?: Item[]
}

const Email = ({ data = '', certificados = [] }: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>{`${certificados.length} certificado(s) digital(is) vencido(s) ou vencendo hoje`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Certificados digitais vencidos</Heading>
        <Text style={text}>
          {`Em ${data}, os certificados digitais abaixo estão vencidos ou vencem hoje. Este aviso é repetido todos os dias até que a data de vencimento seja atualizada no sistema.`}
        </Text>
        {certificados.map((c) => (
          <Section key={`${c.cnpj}-${c.loja}`} style={card}>
            <Text style={loja}>{c.loja}</Text>
            <Text style={linha}>{`CNPJ: ${c.cnpj}`}</Text>
            <Text style={linha}>
              {`Vencimento: ${c.vencimento} — ${c.dias === 0 ? 'vence hoje' : `vencido há ${c.dias} dia(s)`}`}
            </Text>
          </Section>
        ))}
        <Text style={rodape}>MODULOS AB SEMINOVOS · Certificados digitais</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const n = Array.isArray(d['certificados']) ? d['certificados'].length : 0
    return `[Alerta] ${n} certificado(s) digital(is) vencido(s) — ${d['data'] ?? ''}`
  },
  displayName: 'Certificados digitais vencidos',
  previewData: {
    data: '16/12/2026',
    certificados: [
      { loja: 'Kuruma Lexus', cnpj: '00.827.783/0042-50', vencimento: '09/12/2026', dias: 7 },
      { loja: 'Kuruma Epia', cnpj: '00.827.783/0046-83', vencimento: '16/12/2026', dias: 0 },
    ],
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 25px', maxWidth: '560px' }
const h1 = { fontSize: '20px', color: '#0f172a', margin: '0 0 12px' }
const text = { fontSize: '14px', color: '#334155', lineHeight: '22px', margin: '0 0 16px' }
const card = { border: '1px solid #e2e8f0', borderLeft: '4px solid #dc2626', borderRadius: '6px', padding: '10px 14px', margin: '0 0 10px' }
const loja = { fontSize: '15px', fontWeight: 'bold' as const, color: '#0f172a', margin: '0 0 4px' }
const linha = { fontSize: '13px', color: '#475569', margin: '0', lineHeight: '20px' }
const rodape = { fontSize: '12px', color: '#94a3b8', margin: '20px 0 0' }
