export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      certificados_config: {
        Row: {
          email_notificacao: string | null
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          email_notificacao?: string | null
          id?: boolean
          updated_at?: string
        }
        Update: {
          email_notificacao?: string | null
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      certificados_digitais: {
        Row: {
          ativo: boolean
          cnpj: string
          created_at: string
          data_vencimento: string
          id: string
          loja: string
          ultima_notificacao_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj: string
          created_at?: string
          data_vencimento: string
          id?: string
          loja: string
          ultima_notificacao_em?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string
          created_at?: string
          data_vencimento?: string
          id?: string
          loja?: string
          ultima_notificacao_em?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      compras_cadastros: {
        Row: {
          ativo: boolean
          categoria: string
          created_at: string
          exige_anexo: boolean
          exige_descricao: boolean
          grupo: string | null
          id: string
          label: string
          obrigatorio: boolean
          ordem: number
          tipo_campo: string | null
          tipo_pessoa: string | null
          uf: string | null
          updated_at: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria: string
          created_at?: string
          exige_anexo?: boolean
          exige_descricao?: boolean
          grupo?: string | null
          id?: string
          label: string
          obrigatorio?: boolean
          ordem?: number
          tipo_campo?: string | null
          tipo_pessoa?: string | null
          uf?: string | null
          updated_at?: string
          valor: string
        }
        Update: {
          ativo?: boolean
          categoria?: string
          created_at?: string
          exige_anexo?: boolean
          exige_descricao?: boolean
          grupo?: string | null
          id?: string
          label?: string
          obrigatorio?: boolean
          ordem?: number
          tipo_campo?: string | null
          tipo_pessoa?: string | null
          uf?: string | null
          updated_at?: string
          valor?: string
        }
        Relationships: []
      }
      compras_chamados: {
        Row: {
          ano_modelo: string | null
          assumido_em: string | null
          assumido_por: string | null
          campos_extras: NonNullable<Json>
          campos_liberados: string[] | null
          cancelado_em: string | null
          chassi: string | null
          codigo_avaliacao_nbs: string | null
          concluido_em: string | null
          cor_externa: string | null
          cpf_cnpj: string
          created_at: string
          criado_por: string
          estado_uf: string
          filial_id: string | null
          id: string
          loja_estoque: string | null
          modelo: string | null
          motivo_cancelamento: string | null
          motivo_pendencia: string | null
          motivo_suspensao: string | null
          nf_observacao: string | null
          nf_status: string | null
          nome: string
          notificacao_ultima_envio: NonNullable<Json>
          observacao_cancelamento: string | null
          observacao_compra: string | null
          observacao_pendencia: string | null
          observacao_solicitante: string | null
          observacao_suspensao: string | null
          ordem: number | null
          placa: string
          renavam: string | null
          status: string
          status_entrou_em: string
          suspenso_em: string | null
          suspenso_por: string | null
          tem_inscricao_estadual: boolean | null
          tipo_compra: string
          tipo_pessoa: string
          updated_at: string
          valor_avaliado: number | null
        }
        ComputedFields: never
        Insert: {
          ano_modelo?: string | null
          assumido_em?: string | null
          assumido_por?: string | null
          campos_extras?: NonNullable<Json>
          campos_liberados?: string[] | null
          cancelado_em?: string | null
          chassi?: string | null
          codigo_avaliacao_nbs?: string | null
          concluido_em?: string | null
          cor_externa?: string | null
          cpf_cnpj: string
          created_at?: string
          criado_por: string
          estado_uf: string
          filial_id?: string | null
          id?: string
          loja_estoque?: string | null
          modelo?: string | null
          motivo_cancelamento?: string | null
          motivo_pendencia?: string | null
          motivo_suspensao?: string | null
          nf_observacao?: string | null
          nf_status?: string | null
          nome: string
          notificacao_ultima_envio?: NonNullable<Json>
          observacao_cancelamento?: string | null
          observacao_compra?: string | null
          observacao_pendencia?: string | null
          observacao_solicitante?: string | null
          observacao_suspensao?: string | null
          ordem?: number | null
          placa: string
          renavam?: string | null
          status?: string
          status_entrou_em?: string
          suspenso_em?: string | null
          suspenso_por?: string | null
          tem_inscricao_estadual?: boolean | null
          tipo_compra: string
          tipo_pessoa: string
          updated_at?: string
          valor_avaliado?: number | null
        }
        Update: {
          ano_modelo?: string | null
          assumido_em?: string | null
          assumido_por?: string | null
          campos_extras?: NonNullable<Json>
          campos_liberados?: string[] | null
          cancelado_em?: string | null
          chassi?: string | null
          codigo_avaliacao_nbs?: string | null
          concluido_em?: string | null
          cor_externa?: string | null
          cpf_cnpj?: string
          created_at?: string
          criado_por?: string
          estado_uf?: string
          filial_id?: string | null
          id?: string
          loja_estoque?: string | null
          modelo?: string | null
          motivo_cancelamento?: string | null
          motivo_pendencia?: string | null
          motivo_suspensao?: string | null
          nf_observacao?: string | null
          nf_status?: string | null
          nome?: string
          notificacao_ultima_envio?: NonNullable<Json>
          observacao_cancelamento?: string | null
          observacao_compra?: string | null
          observacao_pendencia?: string | null
          observacao_solicitante?: string | null
          observacao_suspensao?: string | null
          ordem?: number | null
          placa?: string
          renavam?: string | null
          status?: string
          status_entrou_em?: string
          suspenso_em?: string | null
          suspenso_por?: string | null
          tem_inscricao_estadual?: boolean | null
          tipo_compra?: string
          tipo_pessoa?: string
          updated_at?: string
          valor_avaliado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "compras_chamados_filial_id_fkey"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "toyota_filiais"
            referencedColumns: ["id"]
          },
        ]
      }
      compras_debitos: {
        Row: {
          chamado_id: string
          comprovante_path: string | null
          created_at: string
          id: string
          observacao: string | null
          status: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          chamado_id: string
          comprovante_path?: string | null
          created_at?: string
          id?: string
          observacao?: string | null
          status: string
          tipo: string
        }
        Update: {
          chamado_id?: string
          comprovante_path?: string | null
          created_at?: string
          id?: string
          observacao?: string | null
          status?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "compras_debitos_chamado_id_fkey"
            columns: ["chamado_id"]
            isOneToOne: false
            referencedRelation: "compras_chamados"
            referencedColumns: ["id"]
          },
        ]
      }
      compras_documentos: {
        Row: {
          categoria: string
          chamado_id: string
          created_at: string
          descricao: string | null
          enviado_por: string | null
          id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          chamado_id: string
          created_at?: string
          descricao?: string | null
          enviado_por?: string | null
          id?: string
          storage_path: string
        }
        Update: {
          categoria?: string
          chamado_id?: string
          created_at?: string
          descricao?: string | null
          enviado_por?: string | null
          id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "compras_documentos_chamado_id_fkey"
            columns: ["chamado_id"]
            isOneToOne: false
            referencedRelation: "compras_chamados"
            referencedColumns: ["id"]
          },
        ]
      }
      compras_historico: {
        Row: {
          acao: string
          anexo_path: string | null
          autor_id: string | null
          campo: string | null
          chamado_id: string
          created_at: string
          id: string
          motivo: string | null
          observacao: string | null
          valor_antes: string | null
          valor_depois: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          anexo_path?: string | null
          autor_id?: string | null
          campo?: string | null
          chamado_id: string
          created_at?: string
          id?: string
          motivo?: string | null
          observacao?: string | null
          valor_antes?: string | null
          valor_depois?: string | null
        }
        Update: {
          acao?: string
          anexo_path?: string | null
          autor_id?: string | null
          campo?: string | null
          chamado_id?: string
          created_at?: string
          id?: string
          motivo?: string | null
          observacao?: string | null
          valor_antes?: string | null
          valor_depois?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "compras_historico_chamado_id_fkey"
            columns: ["chamado_id"]
            isOneToOne: false
            referencedRelation: "compras_chamados"
            referencedColumns: ["id"]
          },
        ]
      }
      compras_notificacoes: {
        Row: {
          chamado_id: string
          criado_em: string
          destinatario_id: string
          enviado_em: string | null
          id: string
          lido_em: string | null
          link: string | null
          mensagem: string
          status_notif: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          chamado_id: string
          criado_em?: string
          destinatario_id: string
          enviado_em?: string | null
          id?: string
          lido_em?: string | null
          link?: string | null
          mensagem: string
          status_notif?: string
          tipo: string
          titulo: string
        }
        Update: {
          chamado_id?: string
          criado_em?: string
          destinatario_id?: string
          enviado_em?: string | null
          id?: string
          lido_em?: string | null
          link?: string | null
          mensagem?: string
          status_notif?: string
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "compras_notificacoes_chamado_id_fkey"
            columns: ["chamado_id"]
            isOneToOne: false
            referencedRelation: "compras_chamados"
            referencedColumns: ["id"]
          },
        ]
      }
      cron_log: {
        Row: {
          created_at: string | null
          detalhes: Json | null
          finalizado_em: string | null
          id: string
          iniciado_em: string | null
          job_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          detalhes?: Json | null
          finalizado_em?: string | null
          id?: string
          iniciado_em?: string | null
          job_name: string
          status: string
        }
        Update: {
          created_at?: string | null
          detalhes?: Json | null
          finalizado_em?: string | null
          id?: string
          iniciado_em?: string | null
          job_name?: string
          status?: string
        }
        Relationships: []
      }
      documentos_arquivo: {
        Row: {
          arquivo_nome: string
          arquivo_tamanho: number | null
          arquivo_url: string
          data_vencimento: string | null
          empresa_id: string
          id: string
          notificado_em: string | null
          storage_path: string | null
          tipo_id: string
          uploaded_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome: string
          arquivo_tamanho?: number | null
          arquivo_url: string
          data_vencimento?: string | null
          empresa_id: string
          id?: string
          notificado_em?: string | null
          storage_path?: string | null
          tipo_id: string
          uploaded_at?: string
        }
        Update: {
          arquivo_nome?: string
          arquivo_tamanho?: number | null
          arquivo_url?: string
          data_vencimento?: string | null
          empresa_id?: string
          id?: string
          notificado_em?: string | null
          storage_path?: string | null
          tipo_id?: string
          uploaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documentos_arquivo_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_arquivo_tipo_id_fkey"
            columns: ["tipo_id"]
            isOneToOne: false
            referencedRelation: "documentos_tipo"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_tipo: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      empresas: {
        Row: {
          ativo: boolean
          cnpj: string
          created_at: string
          email_notificacao: string | null
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cnpj: string
          created_at?: string
          email_notificacao?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cnpj?: string
          created_at?: string
          email_notificacao?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      estoque_acoes_matriz: {
        Row: {
          concluido: boolean
          concluido_em: string | null
          concluido_por: string | null
          created_at: string
          faixa_id: string | null
          id: string
          tipo_acao: string
          updated_at: string
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          concluido?: boolean
          concluido_em?: string | null
          concluido_por?: string | null
          created_at?: string
          faixa_id?: string | null
          id?: string
          tipo_acao: string
          updated_at?: string
          veiculo_id: string
        }
        Update: {
          concluido?: boolean
          concluido_em?: string | null
          concluido_por?: string | null
          created_at?: string
          faixa_id?: string | null
          id?: string
          tipo_acao?: string
          updated_at?: string
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_acoes_matriz_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "estoque_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_anuncios: {
        Row: {
          ano_fabricacao: string | null
          ano_modelo: string | null
          canal_olx: boolean
          canal_site_proprio: boolean
          canal_webmotors: boolean
          chassi: string
          codigo: string | null
          conta: string | null
          cor: string | null
          created_at: string
          dados: NonNullable<Json>
          deleted_at: string | null
          id: string
          importado_em: string
          km: number | null
          marca: string | null
          modelo: string | null
          placa: string | null
          plataformas: NonNullable<Json>
          preco_venda: number | null
          qtd_fotos: number | null
          status: string | null
          updated_at: string
          versao: string | null
          webmotors_planos: string | null
        }
        ComputedFields: never
        Insert: {
          ano_fabricacao?: string | null
          ano_modelo?: string | null
          canal_olx?: boolean
          canal_site_proprio?: boolean
          canal_webmotors?: boolean
          chassi: string
          codigo?: string | null
          conta?: string | null
          cor?: string | null
          created_at?: string
          dados?: NonNullable<Json>
          deleted_at?: string | null
          id?: string
          importado_em?: string
          km?: number | null
          marca?: string | null
          modelo?: string | null
          placa?: string | null
          plataformas?: NonNullable<Json>
          preco_venda?: number | null
          qtd_fotos?: number | null
          status?: string | null
          updated_at?: string
          versao?: string | null
          webmotors_planos?: string | null
        }
        Update: {
          ano_fabricacao?: string | null
          ano_modelo?: string | null
          canal_olx?: boolean
          canal_site_proprio?: boolean
          canal_webmotors?: boolean
          chassi?: string
          codigo?: string | null
          conta?: string | null
          cor?: string | null
          created_at?: string
          dados?: NonNullable<Json>
          deleted_at?: string | null
          id?: string
          importado_em?: string
          km?: number | null
          marca?: string | null
          modelo?: string | null
          placa?: string | null
          plataformas?: NonNullable<Json>
          preco_venda?: number | null
          qtd_fotos?: number | null
          status?: string | null
          updated_at?: string
          versao?: string | null
          webmotors_planos?: string | null
        }
        Relationships: []
      }
      estoque_config: {
        Row: {
          chave: string
          updated_at: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          updated_at?: string
          valor: string
        }
        Update: {
          chave?: string
          updated_at?: string
          valor?: string
        }
        Relationships: []
      }
      estoque_empresas_nbs: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome_exibicao: string
          origem_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome_exibicao: string
          origem_id: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome_exibicao?: string
          origem_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_empresas_nbs_origem_id_fkey"
            columns: ["origem_id"]
            isOneToOne: false
            referencedRelation: "estoque_origens"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_faixas_dias: {
        Row: {
          ativo: boolean
          created_at: string
          dia_fim: number
          dia_inicio: number
          id: string
          nome: string
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          dia_fim: number
          dia_inicio: number
          id?: string
          nome: string
          ordem?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          dia_fim?: number
          dia_inicio?: number
          id?: string
          nome?: string
          ordem?: number
          updated_at?: string
        }
        Relationships: []
      }
      estoque_faixas_km: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          km_fim: number
          km_inicio: number
          nome: string
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          km_fim?: number
          km_inicio?: number
          nome: string
          ordem?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          km_fim?: number
          km_inicio?: number
          nome?: string
          ordem?: number
          updated_at?: string
        }
        Relationships: []
      }
      estoque_finalidades: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      estoque_importacoes: {
        Row: {
          arquivo_nome: string | null
          arquivo_path: string | null
          created_at: string
          id: string
          relatorio: NonNullable<Json>
          tipo: string
          total_atualizados: number
          total_ignorados: number
          total_importados: number
          total_linhas: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_path?: string | null
          created_at?: string
          id?: string
          relatorio?: NonNullable<Json>
          tipo: string
          total_atualizados?: number
          total_ignorados?: number
          total_importados?: number
          total_linhas?: number
          user_id?: string | null
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_path?: string | null
          created_at?: string
          id?: string
          relatorio?: NonNullable<Json>
          tipo?: string
          total_atualizados?: number
          total_ignorados?: number
          total_importados?: number
          total_linhas?: number
          user_id?: string | null
        }
        Relationships: []
      }
      estoque_origens: {
        Row: {
          ativo: boolean
          codigo: number
          created_at: string
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          codigo: number
          created_at?: string
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          codigo?: number
          created_at?: string
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: []
      }
      estoque_pref_colunas: {
        Row: {
          colunas: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          colunas?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          colunas?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      estoque_regra_leads: {
        Row: {
          created_at: string
          id: string
          leads_max: number | null
          leads_min: number | null
          ordem: number
          percentual: number
          regra_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          leads_max?: number | null
          leads_min?: number | null
          ordem?: number
          percentual?: number
          regra_id: string
        }
        Update: {
          created_at?: string
          id?: string
          leads_max?: number | null
          leads_min?: number | null
          ordem?: number
          percentual?: number
          regra_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_regra_leads_regra_id_fkey"
            columns: ["regra_id"]
            isOneToOne: false
            referencedRelation: "estoque_regras"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_regras: {
        Row: {
          acao_aceleradores: boolean
          acao_auditoria: boolean
          acao_fotos_ia: boolean
          acao_repescagem: boolean
          arredonda_990: boolean
          ativo: boolean
          canais_exigidos: string[]
          canal_referencia: string
          checagem_mercado_ativa: boolean
          classificacao: string
          created_at: string
          faixa_id: string
          fallback_niveis: NonNullable<Json>
          gera_tarefa: boolean
          id: string
          min_fotos: number
          nome_tarefa: string | null
          nova_finalidade: string | null
          percentual: number
          piso_fipe_ativo: boolean
          piso_fipe_percentual: number | null
          teto_fipe_ativo: boolean
          teto_fipe_percentual: number | null
          tipo_regra: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acao_aceleradores?: boolean
          acao_auditoria?: boolean
          acao_fotos_ia?: boolean
          acao_repescagem?: boolean
          arredonda_990?: boolean
          ativo?: boolean
          canais_exigidos?: string[]
          canal_referencia?: string
          checagem_mercado_ativa?: boolean
          classificacao: string
          created_at?: string
          faixa_id: string
          fallback_niveis?: NonNullable<Json>
          gera_tarefa?: boolean
          id?: string
          min_fotos?: number
          nome_tarefa?: string | null
          nova_finalidade?: string | null
          percentual?: number
          piso_fipe_ativo?: boolean
          piso_fipe_percentual?: number | null
          teto_fipe_ativo?: boolean
          teto_fipe_percentual?: number | null
          tipo_regra?: string
          updated_at?: string
        }
        Update: {
          acao_aceleradores?: boolean
          acao_auditoria?: boolean
          acao_fotos_ia?: boolean
          acao_repescagem?: boolean
          arredonda_990?: boolean
          ativo?: boolean
          canais_exigidos?: string[]
          canal_referencia?: string
          checagem_mercado_ativa?: boolean
          classificacao?: string
          created_at?: string
          faixa_id?: string
          fallback_niveis?: NonNullable<Json>
          gera_tarefa?: boolean
          id?: string
          min_fotos?: number
          nome_tarefa?: string | null
          nova_finalidade?: string | null
          percentual?: number
          piso_fipe_ativo?: boolean
          piso_fipe_percentual?: number | null
          teto_fipe_ativo?: boolean
          teto_fipe_percentual?: number | null
          tipo_regra?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_regras_faixa_id_fkey"
            columns: ["faixa_id"]
            isOneToOne: false
            referencedRelation: "estoque_faixas_dias"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_tarefas_lead: {
        Row: {
          concluido: boolean
          concluido_em: string | null
          concluido_por: string | null
          created_at: string
          faixa_nome: string | null
          id: string
          nome: string
          regra_id: string | null
          updated_at: string
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          concluido?: boolean
          concluido_em?: string | null
          concluido_por?: string | null
          created_at?: string
          faixa_nome?: string | null
          id?: string
          nome: string
          regra_id?: string | null
          updated_at?: string
          veiculo_id: string
        }
        Update: {
          concluido?: boolean
          concluido_em?: string | null
          concluido_por?: string | null
          created_at?: string
          faixa_nome?: string | null
          id?: string
          nome?: string
          regra_id?: string | null
          updated_at?: string
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_tarefas_lead_regra_id_fkey"
            columns: ["regra_id"]
            isOneToOne: false
            referencedRelation: "estoque_regras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_tarefas_lead_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "estoque_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_valor_historico: {
        Row: {
          classificacao: string | null
          created_at: string
          faixa_nome: string | null
          id: string
          memoria_calculo: NonNullable<Json>
          origem: string
          percentual: number | null
          regra_tipo: string | null
          usuario_id: string | null
          usuario_nome: string | null
          valor_anterior: number | null
          valor_novo: number | null
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          classificacao?: string | null
          created_at?: string
          faixa_nome?: string | null
          id?: string
          memoria_calculo?: NonNullable<Json>
          origem?: string
          percentual?: number | null
          regra_tipo?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
          valor_anterior?: number | null
          valor_novo?: number | null
          veiculo_id: string
        }
        Update: {
          classificacao?: string | null
          created_at?: string
          faixa_nome?: string | null
          id?: string
          memoria_calculo?: NonNullable<Json>
          origem?: string
          percentual?: number | null
          regra_tipo?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
          valor_anterior?: number | null
          valor_novo?: number | null
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_valor_historico_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "estoque_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_veiculos: {
        Row: {
          acao_planilha: string | null
          ano_mod: string | null
          campos_manuais: string[]
          chassi: string
          chassi_resumido: string
          classificacao: string | null
          codigo_fipe: string | null
          cor: string | null
          created_at: string
          custo_total: number | null
          deleted_at: string | null
          dias_em_estoque: number
          editado_em: string | null
          em_repasse: boolean
          em_vendido: boolean
          empresa_nbs_id: string | null
          faixa_id_atual: string | null
          finalidade: string | null
          finalidade_atual: string | null
          fipe: number | null
          fotos_qtd: number | null
          id: string
          importado_em: string
          inativado_em: string | null
          inativo: boolean
          km: number | null
          leads_60_dias: number
          loja: string | null
          modelo: string | null
          origem_id: string
          percentual_fipe_planilha: number | null
          placa: string | null
          regional: string | null
          ultimo_calculo_em: string | null
          updated_at: string
          valor_anunciado_planilha: number | null
          valor_anuncio_calculado: number | null
          valor_manual_faixa_id: string | null
          valor_motor: number | null
          webmotors_atualizado_em: string | null
          webmotors_data_referencia: string | null
          webmotors_observacao: string | null
          webmotors_url: string | null
          webmotors_valor: number | null
        }
        ComputedFields: never
        Insert: {
          acao_planilha?: string | null
          ano_mod?: string | null
          campos_manuais?: string[]
          chassi: string
          chassi_resumido: string
          classificacao?: string | null
          codigo_fipe?: string | null
          cor?: string | null
          created_at?: string
          custo_total?: number | null
          deleted_at?: string | null
          dias_em_estoque?: number
          editado_em?: string | null
          em_repasse?: boolean
          em_vendido?: boolean
          empresa_nbs_id?: string | null
          faixa_id_atual?: string | null
          finalidade?: string | null
          finalidade_atual?: string | null
          fipe?: number | null
          fotos_qtd?: number | null
          id?: string
          importado_em?: string
          inativado_em?: string | null
          inativo?: boolean
          km?: number | null
          leads_60_dias?: number
          loja?: string | null
          modelo?: string | null
          origem_id: string
          percentual_fipe_planilha?: number | null
          placa?: string | null
          regional?: string | null
          ultimo_calculo_em?: string | null
          updated_at?: string
          valor_anunciado_planilha?: number | null
          valor_anuncio_calculado?: number | null
          valor_manual_faixa_id?: string | null
          valor_motor?: number | null
          webmotors_atualizado_em?: string | null
          webmotors_data_referencia?: string | null
          webmotors_observacao?: string | null
          webmotors_url?: string | null
          webmotors_valor?: number | null
        }
        Update: {
          acao_planilha?: string | null
          ano_mod?: string | null
          campos_manuais?: string[]
          chassi?: string
          chassi_resumido?: string
          classificacao?: string | null
          codigo_fipe?: string | null
          cor?: string | null
          created_at?: string
          custo_total?: number | null
          deleted_at?: string | null
          dias_em_estoque?: number
          editado_em?: string | null
          em_repasse?: boolean
          em_vendido?: boolean
          empresa_nbs_id?: string | null
          faixa_id_atual?: string | null
          finalidade?: string | null
          finalidade_atual?: string | null
          fipe?: number | null
          fotos_qtd?: number | null
          id?: string
          importado_em?: string
          inativado_em?: string | null
          inativo?: boolean
          km?: number | null
          leads_60_dias?: number
          loja?: string | null
          modelo?: string | null
          origem_id?: string
          percentual_fipe_planilha?: number | null
          placa?: string | null
          regional?: string | null
          ultimo_calculo_em?: string | null
          updated_at?: string
          valor_anunciado_planilha?: number | null
          valor_anuncio_calculado?: number | null
          valor_manual_faixa_id?: string | null
          valor_motor?: number | null
          webmotors_atualizado_em?: string | null
          webmotors_data_referencia?: string | null
          webmotors_observacao?: string | null
          webmotors_url?: string | null
          webmotors_valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "estoque_veiculos_empresa_nbs_id_fkey"
            columns: ["empresa_nbs_id"]
            isOneToOne: false
            referencedRelation: "estoque_empresas_nbs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_veiculos_faixa_id_atual_fkey"
            columns: ["faixa_id_atual"]
            isOneToOne: false
            referencedRelation: "estoque_faixas_dias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_veiculos_origem_id_fkey"
            columns: ["origem_id"]
            isOneToOne: false
            referencedRelation: "estoque_origens"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_vendas_historico: {
        Row: {
          ano_modelo: string | null
          chassi: string | null
          codigo_fipe: string | null
          created_at: string
          data_venda: string | null
          deleted_at: string | null
          dias_em_estoque: number | null
          finalidade: string | null
          id: string
          km: number | null
          loja: string | null
          lucro_bruto: number | null
          modelo: string | null
          nome_cliente: string | null
          placa: string | null
          regional: string | null
          updated_at: string
          valor_custo: number | null
          valor_imposto: number | null
          valor_venda: number | null
          vendedor: string | null
          versao: string | null
        }
        ComputedFields: never
        Insert: {
          ano_modelo?: string | null
          chassi?: string | null
          codigo_fipe?: string | null
          created_at?: string
          data_venda?: string | null
          deleted_at?: string | null
          dias_em_estoque?: number | null
          finalidade?: string | null
          id?: string
          km?: number | null
          loja?: string | null
          lucro_bruto?: number | null
          modelo?: string | null
          nome_cliente?: string | null
          placa?: string | null
          regional?: string | null
          updated_at?: string
          valor_custo?: number | null
          valor_imposto?: number | null
          valor_venda?: number | null
          vendedor?: string | null
          versao?: string | null
        }
        Update: {
          ano_modelo?: string | null
          chassi?: string | null
          codigo_fipe?: string | null
          created_at?: string
          data_venda?: string | null
          deleted_at?: string | null
          dias_em_estoque?: number | null
          finalidade?: string | null
          id?: string
          km?: number | null
          loja?: string | null
          lucro_bruto?: number | null
          modelo?: string | null
          nome_cliente?: string | null
          placa?: string | null
          regional?: string | null
          updated_at?: string
          valor_custo?: number | null
          valor_imposto?: number | null
          valor_venda?: number | null
          vendedor?: string | null
          versao?: string | null
        }
        Relationships: []
      }
      estoque_webmotors_historico: {
        Row: {
          arquivo_nome: string | null
          created_at: string
          data_referencia: string | null
          id: string
          observacao: string | null
          placa: string
          url_anuncio: string | null
          usuario_id: string | null
          usuario_nome: string | null
          valor_anterior: number | null
          valor_novo: number
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          created_at?: string
          data_referencia?: string | null
          id?: string
          observacao?: string | null
          placa: string
          url_anuncio?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
          valor_anterior?: number | null
          valor_novo: number
          veiculo_id: string
        }
        Update: {
          arquivo_nome?: string | null
          created_at?: string
          data_referencia?: string | null
          id?: string
          observacao?: string | null
          placa?: string
          url_anuncio?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
          valor_anterior?: number | null
          valor_novo?: number
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "estoque_webmotors_historico_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "estoque_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      password_reset_codes: {
        Row: {
          attempts: number
          code: string
          created_at: string
          expires_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          created_at?: string
          expires_at: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      prep_auditoria_historico: {
        Row: {
          created_at: string
          dados: NonNullable<Json>
          id: string
          importacao_id: string | null
          importado_em: string
          placa: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dados?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          importado_em?: string
          placa: string
        }
        Update: {
          created_at?: string
          dados?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          importado_em?: string
          placa?: string
        }
        Relationships: [
          {
            foreignKeyName: "prep_auditoria_historico_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "prep_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      prep_base_linhas: {
        Row: {
          created_at: string
          dados: NonNullable<Json>
          id: string
          importacao_id: string | null
          placa: string
          placa_alt: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dados?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          placa: string
          placa_alt?: string | null
          tipo: string
        }
        Update: {
          created_at?: string
          dados?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          placa?: string
          placa_alt?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "prep_base_linhas_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "prep_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      prep_config_indicadores: {
        Row: {
          config: NonNullable<Json>
          habilitado: boolean
          indicador: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          habilitado?: boolean
          indicador: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          habilitado?: boolean
          indicador?: string
          updated_at?: string
        }
        Relationships: []
      }
      prep_dashboard_historico_diario: {
        Row: {
          created_at: string
          data_referencia: string
          dimensoes: NonNullable<Json>
          id: string
          importacao_id: string | null
          indicadores: NonNullable<Json>
          total_ativos: number
          total_pendentes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_referencia?: string
          dimensoes: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          indicadores: NonNullable<Json>
          total_ativos: number
          total_pendentes: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_referencia?: string
          dimensoes?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          indicadores?: NonNullable<Json>
          total_ativos?: number
          total_pendentes?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prep_dashboard_historico_diario_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "prep_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      prep_gestor_regional: {
        Row: {
          created_at: string
          gestor: string
          id: string
          loja: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gestor: string
          id?: string
          loja: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          gestor?: string
          id?: string
          loja?: string
          updated_at?: string
        }
        Relationships: []
      }
      prep_importacoes: {
        Row: {
          arquivo_nome: string | null
          created_at: string
          id: string
          mensagem: string | null
          status: string
          tipo: string
          total_linhas: number
          total_validas: number
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          created_at?: string
          id?: string
          mensagem?: string | null
          status?: string
          tipo: string
          total_linhas?: number
          total_validas?: number
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          arquivo_nome?: string | null
          created_at?: string
          id?: string
          mensagem?: string | null
          status?: string
          tipo?: string
          total_linhas?: number
          total_validas?: number
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: []
      }
      prep_lojas: {
        Row: {
          created_at: string
          id: string
          loja: string
          regional: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          loja: string
          regional: string
        }
        Update: {
          created_at?: string
          id?: string
          loja?: string
          regional?: string
        }
        Relationships: []
      }
      prep_lojas_agrupamento: {
        Row: {
          created_at: string
          id: string
          loja_canonica: string
          loja_origem: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          loja_canonica: string
          loja_origem: string
        }
        Update: {
          created_at?: string
          id?: string
          loja_canonica?: string
          loja_origem?: string
        }
        Relationships: []
      }
      prep_lojas_direcionamento: {
        Row: {
          created_at: string
          id: string
          loja_responsavel: string
          loja_sem_operacao: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          loja_responsavel: string
          loja_sem_operacao: string
        }
        Update: {
          created_at?: string
          id?: string
          loja_responsavel?: string
          loja_sem_operacao?: string
        }
        Relationships: []
      }
      prep_observacoes: {
        Row: {
          autor_id: string | null
          autor_nome: string | null
          created_at: string
          id: string
          placa: string
          texto: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          autor_nome?: string | null
          created_at?: string
          id?: string
          placa: string
          texto: string
        }
        Update: {
          autor_id?: string | null
          autor_nome?: string | null
          created_at?: string
          id?: string
          placa?: string
          texto?: string
        }
        Relationships: []
      }
      prep_observacoes_anexos: {
        Row: {
          created_at: string
          id: string
          nome_original: string
          observacao_id: string
          storage_path: string
          tamanho: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome_original: string
          observacao_id: string
          storage_path: string
          tamanho?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          nome_original?: string
          observacao_id?: string
          storage_path?: string
          tamanho?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "prep_observacoes_anexos_observacao_id_fkey"
            columns: ["observacao_id"]
            isOneToOne: false
            referencedRelation: "prep_observacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      prep_regional_responsavel: {
        Row: {
          chave: string
          chave_tipo: string
          created_at: string
          id: string
          responsavel: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          chave_tipo: string
          created_at?: string
          id?: string
          responsavel: string
        }
        Update: {
          chave?: string
          chave_tipo?: string
          created_at?: string
          id?: string
          responsavel?: string
        }
        Relationships: []
      }
      prep_veiculos: {
        Row: {
          ano_mod: string | null
          anunciado: boolean | null
          ativo: boolean
          chassi: string | null
          classificacao: string | null
          cor: string | null
          created_at: string
          custo_total: number | null
          dados: NonNullable<Json>
          dias_em_estoque: number | null
          finalidade: string | null
          fipe: number | null
          fotos_qtd: number | null
          id: string
          inativado_em: string | null
          km: number | null
          leads_60_dias: number | null
          loja_bruta: string | null
          modelo: string | null
          placa: string
          regional: string | null
          ultima_importacao_id: string | null
          updated_at: string
          valor_anunciado: number | null
        }
        ComputedFields: never
        Insert: {
          ano_mod?: string | null
          anunciado?: boolean | null
          ativo?: boolean
          chassi?: string | null
          classificacao?: string | null
          cor?: string | null
          created_at?: string
          custo_total?: number | null
          dados?: NonNullable<Json>
          dias_em_estoque?: number | null
          finalidade?: string | null
          fipe?: number | null
          fotos_qtd?: number | null
          id?: string
          inativado_em?: string | null
          km?: number | null
          leads_60_dias?: number | null
          loja_bruta?: string | null
          modelo?: string | null
          placa: string
          regional?: string | null
          ultima_importacao_id?: string | null
          updated_at?: string
          valor_anunciado?: number | null
        }
        Update: {
          ano_mod?: string | null
          anunciado?: boolean | null
          ativo?: boolean
          chassi?: string | null
          classificacao?: string | null
          cor?: string | null
          created_at?: string
          custo_total?: number | null
          dados?: NonNullable<Json>
          dias_em_estoque?: number | null
          finalidade?: string | null
          fipe?: number | null
          fotos_qtd?: number | null
          id?: string
          inativado_em?: string | null
          km?: number | null
          leads_60_dias?: number | null
          loja_bruta?: string | null
          modelo?: string | null
          placa?: string
          regional?: string | null
          ultima_importacao_id?: string | null
          updated_at?: string
          valor_anunciado?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          ativo: boolean
          campos_customizados: NonNullable<Json>
          central_compras: boolean
          cnpj: string | null
          created_at: string
          email_recuperacao: string | null
          empresa_id: string | null
          filial_id: string | null
          id: string
          modulos: string[]
          nome_fantasia: string | null
          pode_criar_admin: boolean
          status: string
          tipo_usuario: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          campos_customizados?: NonNullable<Json>
          central_compras?: boolean
          cnpj?: string | null
          created_at?: string
          email_recuperacao?: string | null
          empresa_id?: string | null
          filial_id?: string | null
          id: string
          modulos?: string[]
          nome_fantasia?: string | null
          pode_criar_admin?: boolean
          status?: string
          tipo_usuario?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          ativo?: boolean
          campos_customizados?: NonNullable<Json>
          central_compras?: boolean
          cnpj?: string | null
          created_at?: string
          email_recuperacao?: string | null
          empresa_id?: string | null
          filial_id?: string | null
          id?: string
          modulos?: string[]
          nome_fantasia?: string | null
          pode_criar_admin?: boolean
          status?: string
          tipo_usuario?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_filial_id_fkey"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "toyota_filiais"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          endpoint: string
          id: string
          last_used_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key: string
          created_at?: string
          endpoint: string
          id?: string
          last_used_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_used_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      repasse_alertas: {
        Row: {
          ativo: boolean
          chave: string
          ciente_em: string | null
          ciente_observacao: string | null
          ciente_por: string | null
          ciente_por_nome: string | null
          criado_em: string
          detalhe: string | null
          id: string
          placa: string
          resolvido_em: string | null
          tipo: string
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          chave?: string
          ciente_em?: string | null
          ciente_observacao?: string | null
          ciente_por?: string | null
          ciente_por_nome?: string | null
          criado_em?: string
          detalhe?: string | null
          id?: string
          placa: string
          resolvido_em?: string | null
          tipo: string
          veiculo_id: string
        }
        Update: {
          ativo?: boolean
          chave?: string
          ciente_em?: string | null
          ciente_observacao?: string | null
          ciente_por?: string | null
          ciente_por_nome?: string | null
          criado_em?: string
          detalhe?: string | null
          id?: string
          placa?: string
          resolvido_em?: string | null
          tipo?: string
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_alertas_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "repasse_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_anuncios_historico: {
        Row: {
          anunciado: boolean
          id: string
          marcado_em: string
          preco_aprovado: number | null
          preco_aprovado_id: string | null
          usuario_id: string | null
          usuario_nome: string | null
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          anunciado?: boolean
          id?: string
          marcado_em?: string
          preco_aprovado?: number | null
          preco_aprovado_id?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
          veiculo_id: string
        }
        Update: {
          anunciado?: boolean
          id?: string
          marcado_em?: string
          preco_aprovado?: number | null
          preco_aprovado_id?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_anuncios_historico_preco_aprovado_id_fkey"
            columns: ["preco_aprovado_id"]
            isOneToOne: false
            referencedRelation: "repasse_precos_historico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repasse_anuncios_historico_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "repasse_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_base_registros: {
        Row: {
          dados: NonNullable<Json>
          id: string
          importacao_id: string | null
          placa: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          dados?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          placa: string
          tipo: string
        }
        Update: {
          dados?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          placa?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_base_registros_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "repasse_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_classificacoes_historico: {
        Row: {
          calculado_em: string
          classe: string | null
          classe_anterior: string | null
          id: string
          memoria_calculo: NonNullable<Json>
          pontuacao_final: number | null
          regra_id: string | null
          usuario_id: string | null
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          calculado_em?: string
          classe?: string | null
          classe_anterior?: string | null
          id?: string
          memoria_calculo?: NonNullable<Json>
          pontuacao_final?: number | null
          regra_id?: string | null
          usuario_id?: string | null
          veiculo_id: string
        }
        Update: {
          calculado_em?: string
          classe?: string | null
          classe_anterior?: string | null
          id?: string
          memoria_calculo?: NonNullable<Json>
          pontuacao_final?: number | null
          regra_id?: string | null
          usuario_id?: string | null
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_classificacoes_historico_regra_id_fkey"
            columns: ["regra_id"]
            isOneToOne: false
            referencedRelation: "repasse_regras_classificacao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repasse_classificacoes_historico_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "repasse_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_importacao_registros: {
        Row: {
          dados_originais: NonNullable<Json>
          id: string
          importacao_id: string
          mensagens: string[]
          placa_normalizada: string | null
          placa_original: string | null
          registro_valido: boolean
        }
        ComputedFields: never
        Insert: {
          dados_originais?: NonNullable<Json>
          id?: string
          importacao_id: string
          mensagens?: string[]
          placa_normalizada?: string | null
          placa_original?: string | null
          registro_valido?: boolean
        }
        Update: {
          dados_originais?: NonNullable<Json>
          id?: string
          importacao_id?: string
          mensagens?: string[]
          placa_normalizada?: string | null
          placa_original?: string | null
          registro_valido?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "repasse_importacao_registros_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "repasse_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_importacoes: {
        Row: {
          concluido_em: string | null
          data_referencia: string | null
          id: string
          iniciado_em: string
          linhas_lidas: number
          mensagens: NonNullable<Json>
          nome_arquivo: string | null
          placas_duplicadas: number
          placas_invalidas: number
          placas_validas: number
          status_processamento: string
          tipo_base: string
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          data_referencia?: string | null
          id?: string
          iniciado_em?: string
          linhas_lidas?: number
          mensagens?: NonNullable<Json>
          nome_arquivo?: string | null
          placas_duplicadas?: number
          placas_invalidas?: number
          placas_validas?: number
          status_processamento?: string
          tipo_base: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          concluido_em?: string | null
          data_referencia?: string | null
          id?: string
          iniciado_em?: string
          linhas_lidas?: number
          mensagens?: NonNullable<Json>
          nome_arquivo?: string | null
          placas_duplicadas?: number
          placas_invalidas?: number
          placas_validas?: number
          status_processamento?: string
          tipo_base?: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: []
      }
      repasse_inconsistencias: {
        Row: {
          criado_em: string
          detalhe: string | null
          id: string
          importacao_id: string | null
          origem: string
          placa: string | null
          tipo: string
          tipo_base: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          detalhe?: string | null
          id?: string
          importacao_id?: string | null
          origem: string
          placa?: string | null
          tipo: string
          tipo_base?: string | null
        }
        Update: {
          criado_em?: string
          detalhe?: string | null
          id?: string
          importacao_id?: string | null
          origem?: string
          placa?: string | null
          tipo?: string
          tipo_base?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "repasse_inconsistencias_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "repasse_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_matriz_bases: {
        Row: {
          dados: NonNullable<Json>
          id: string
          importacao_id: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          dados: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          tipo: string
        }
        Update: {
          dados?: NonNullable<Json>
          id?: string
          importacao_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_matriz_bases_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "repasse_matriz_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_matriz_config: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          configuracao: NonNullable<Json>
          id: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          configuracao: NonNullable<Json>
          id?: number
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          configuracao?: NonNullable<Json>
          id?: number
        }
        Relationships: []
      }
      repasse_matriz_importacoes: {
        Row: {
          colunas: string[]
          erros: NonNullable<Json>
          id: string
          importado_em: string
          nome_arquivo: string | null
          registros: number
          tipo: string
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          colunas?: string[]
          erros?: NonNullable<Json>
          id?: string
          importado_em?: string
          nome_arquivo?: string | null
          registros?: number
          tipo: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          colunas?: string[]
          erros?: NonNullable<Json>
          id?: string
          importado_em?: string
          nome_arquivo?: string | null
          registros?: number
          tipo?: string
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: []
      }
      repasse_matriz_regua: {
        Row: {
          acoes: string[]
          atualizado_em: string
          atualizado_por: string | null
          classe: string
          faixa: string
          id: string
          perc_custo: number | null
          reducao: number | null
          teto_fipe: number | null
        }
        ComputedFields: never
        Insert: {
          acoes?: string[]
          atualizado_em?: string
          atualizado_por?: string | null
          classe: string
          faixa: string
          id?: string
          perc_custo?: number | null
          reducao?: number | null
          teto_fipe?: number | null
        }
        Update: {
          acoes?: string[]
          atualizado_em?: string
          atualizado_por?: string | null
          classe?: string
          faixa?: string
          id?: string
          perc_custo?: number | null
          reducao?: number | null
          teto_fipe?: number | null
        }
        Relationships: []
      }
      repasse_observacoes: {
        Row: {
          criado_em: string
          id: string
          placa: string
          texto: string
          usuario_id: string | null
          usuario_nome: string | null
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: string
          placa: string
          texto: string
          usuario_id?: string | null
          usuario_nome?: string | null
          veiculo_id: string
        }
        Update: {
          criado_em?: string
          id?: string
          placa?: string
          texto?: string
          usuario_id?: string | null
          usuario_nome?: string | null
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_observacoes_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "repasse_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_perfis: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          perfil: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          perfil: string
          user_id: string
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          perfil?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_perfis_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_precos_historico: {
        Row: {
          id: string
          memoria_calculo: NonNullable<Json>
          preco_anterior: number | null
          preco_aprovado: number | null
          preco_calculado: number | null
          preco_sugerido: number | null
          registrado_em: string
          regra_id: string | null
          tipo_aprovacao: string | null
          tipo_registro: string
          usuario_id: string | null
          usuario_nome: string | null
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          memoria_calculo?: NonNullable<Json>
          preco_anterior?: number | null
          preco_aprovado?: number | null
          preco_calculado?: number | null
          preco_sugerido?: number | null
          registrado_em?: string
          regra_id?: string | null
          tipo_aprovacao?: string | null
          tipo_registro: string
          usuario_id?: string | null
          usuario_nome?: string | null
          veiculo_id: string
        }
        Update: {
          id?: string
          memoria_calculo?: NonNullable<Json>
          preco_anterior?: number | null
          preco_aprovado?: number | null
          preco_calculado?: number | null
          preco_sugerido?: number | null
          registrado_em?: string
          regra_id?: string | null
          tipo_aprovacao?: string | null
          tipo_registro?: string
          usuario_id?: string | null
          usuario_nome?: string | null
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_precos_historico_regra_id_fkey"
            columns: ["regra_id"]
            isOneToOne: false
            referencedRelation: "repasse_regras_preco"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repasse_precos_historico_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "repasse_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_preferencias_usuario: {
        Row: {
          atualizado_em: string
          colunas_visiveis: string[]
          filtros_salvos: Json | null
          id: string
          ordem_colunas: string[]
          tela: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          colunas_visiveis?: string[]
          filtros_salvos?: Json | null
          id?: string
          ordem_colunas?: string[]
          tela: string
          usuario_id: string
        }
        Update: {
          atualizado_em?: string
          colunas_visiveis?: string[]
          filtros_salvos?: Json | null
          id?: string
          ordem_colunas?: string[]
          tela?: string
          usuario_id?: string
        }
        Relationships: []
      }
      repasse_regras_classificacao: {
        Row: {
          ativo: boolean
          configuracao: NonNullable<Json>
          criado_em: string
          criado_por: string | null
          criado_por_nome: string | null
          id: string
          nome: string
          versao: number
          vigencia_inicio: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          configuracao?: NonNullable<Json>
          criado_em?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          id?: string
          nome: string
          versao: number
          vigencia_inicio?: string
        }
        Update: {
          ativo?: boolean
          configuracao?: NonNullable<Json>
          criado_em?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          id?: string
          nome?: string
          versao?: number
          vigencia_inicio?: string
        }
        Relationships: []
      }
      repasse_regras_preco: {
        Row: {
          ativo: boolean
          configuracao: NonNullable<Json>
          criado_em: string
          criado_por: string | null
          criado_por_nome: string | null
          id: string
          nome: string
          versao: number
          vigencia_inicio: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          configuracao?: NonNullable<Json>
          criado_em?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          id?: string
          nome: string
          versao: number
          vigencia_inicio?: string
        }
        Update: {
          ativo?: boolean
          configuracao?: NonNullable<Json>
          criado_em?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          id?: string
          nome?: string
          versao?: number
          vigencia_inicio?: string
        }
        Relationships: []
      }
      repasse_status_historico: {
        Row: {
          alterado_em: string
          bases_encontradas: string[]
          id: string
          importacao_id: string | null
          status_anterior: string | null
          status_novo: string
          veiculo_id: string
        }
        ComputedFields: never
        Insert: {
          alterado_em?: string
          bases_encontradas?: string[]
          id?: string
          importacao_id?: string | null
          status_anterior?: string | null
          status_novo: string
          veiculo_id: string
        }
        Update: {
          alterado_em?: string
          bases_encontradas?: string[]
          id?: string
          importacao_id?: string | null
          status_anterior?: string | null
          status_novo?: string
          veiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repasse_status_historico_importacao_id_fkey"
            columns: ["importacao_id"]
            isOneToOne: false
            referencedRelation: "repasse_importacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repasse_status_historico_veiculo_id_fkey"
            columns: ["veiculo_id"]
            isOneToOne: false
            referencedRelation: "repasse_veiculos"
            referencedColumns: ["id"]
          },
        ]
      }
      repasse_veiculos: {
        Row: {
          acao_origem: string | null
          alertas: NonNullable<Json>
          ano_modelo: string | null
          anunciado_em: string | null
          anunciado_por: string | null
          anunciado_por_nome: string | null
          aprovado_em: string | null
          aprovado_por: string | null
          aprovado_por_nome: string | null
          ativo_no_estoque: boolean
          atualizado_em: string
          bases_encontradas: string[]
          chassi: string | null
          chassi_resumido: string | null
          classificacao_atual: string | null
          classificacao_origem: string | null
          codigo_fipe: string | null
          combustivel: string | null
          cor: string | null
          criado_em: string
          custo_total: number | null
          dados_estoque: NonNullable<Json>
          dias_estoque: number | null
          finalidade: string | null
          fipe: number | null
          fotos_qtd: number | null
          id: string
          km: number | null
          leads_60: number | null
          loja: string | null
          memoria_classificacao: Json | null
          memoria_preco: Json | null
          modelo: string | null
          origem: string | null
          participacoes_atuais: number | null
          participacoes_invalida: boolean
          perc_fipe: number | null
          placa: string
          pontuacao_atual: number | null
          preco_aprovacao_id: string | null
          preco_aprovado_atual: number | null
          preco_calculado_em: string | null
          preco_sugerido_atual: number | null
          regional: string | null
          saiu_estoque_em: string | null
          situacao_anuncio: string
          situacao_preco: string
          status_atual: string | null
          status_estoque: string | null
          ultima_importacao_em: string | null
          ultima_importacao_id: string | null
          valor_anunciado: number | null
          valor_anunciado_aa: number | null
          valor_custo: number | null
        }
        ComputedFields: never
        Insert: {
          acao_origem?: string | null
          alertas?: NonNullable<Json>
          ano_modelo?: string | null
          anunciado_em?: string | null
          anunciado_por?: string | null
          anunciado_por_nome?: string | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          aprovado_por_nome?: string | null
          ativo_no_estoque?: boolean
          atualizado_em?: string
          bases_encontradas?: string[]
          chassi?: string | null
          chassi_resumido?: string | null
          classificacao_atual?: string | null
          classificacao_origem?: string | null
          codigo_fipe?: string | null
          combustivel?: string | null
          cor?: string | null
          criado_em?: string
          custo_total?: number | null
          dados_estoque?: NonNullable<Json>
          dias_estoque?: number | null
          finalidade?: string | null
          fipe?: number | null
          fotos_qtd?: number | null
          id?: string
          km?: number | null
          leads_60?: number | null
          loja?: string | null
          memoria_classificacao?: Json | null
          memoria_preco?: Json | null
          modelo?: string | null
          origem?: string | null
          participacoes_atuais?: number | null
          participacoes_invalida?: boolean
          perc_fipe?: number | null
          placa: string
          pontuacao_atual?: number | null
          preco_aprovacao_id?: string | null
          preco_aprovado_atual?: number | null
          preco_calculado_em?: string | null
          preco_sugerido_atual?: number | null
          regional?: string | null
          saiu_estoque_em?: string | null
          situacao_anuncio?: string
          situacao_preco?: string
          status_atual?: string | null
          status_estoque?: string | null
          ultima_importacao_em?: string | null
          ultima_importacao_id?: string | null
          valor_anunciado?: number | null
          valor_anunciado_aa?: number | null
          valor_custo?: number | null
        }
        Update: {
          acao_origem?: string | null
          alertas?: NonNullable<Json>
          ano_modelo?: string | null
          anunciado_em?: string | null
          anunciado_por?: string | null
          anunciado_por_nome?: string | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          aprovado_por_nome?: string | null
          ativo_no_estoque?: boolean
          atualizado_em?: string
          bases_encontradas?: string[]
          chassi?: string | null
          chassi_resumido?: string | null
          classificacao_atual?: string | null
          classificacao_origem?: string | null
          codigo_fipe?: string | null
          combustivel?: string | null
          cor?: string | null
          criado_em?: string
          custo_total?: number | null
          dados_estoque?: NonNullable<Json>
          dias_estoque?: number | null
          finalidade?: string | null
          fipe?: number | null
          fotos_qtd?: number | null
          id?: string
          km?: number | null
          leads_60?: number | null
          loja?: string | null
          memoria_classificacao?: Json | null
          memoria_preco?: Json | null
          modelo?: string | null
          origem?: string | null
          participacoes_atuais?: number | null
          participacoes_invalida?: boolean
          perc_fipe?: number | null
          placa?: string
          pontuacao_atual?: number | null
          preco_aprovacao_id?: string | null
          preco_aprovado_atual?: number | null
          preco_calculado_em?: string | null
          preco_sugerido_atual?: number | null
          regional?: string | null
          saiu_estoque_em?: string | null
          situacao_anuncio?: string
          situacao_preco?: string
          status_atual?: string | null
          status_estoque?: string | null
          ultima_importacao_em?: string | null
          ultima_importacao_id?: string | null
          valor_anunciado?: number | null
          valor_anunciado_aa?: number | null
          valor_custo?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "repasse_veiculos_ultima_importacao_id_fkey"
            columns: ["ultima_importacao_id"]
            isOneToOne: false
            referencedRelation: "repasse_importacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_anexos: {
        Row: {
          arquivo_path: string
          created_at: string
          entidade: string
          entidade_id: string
          id: string
          nome_original: string
          tamanho: number | null
          tipo_mime: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_path: string
          created_at?: string
          entidade: string
          entidade_id: string
          id?: string
          nome_original: string
          tamanho?: number | null
          tipo_mime?: string | null
          uploaded_by?: string | null
        }
        Update: {
          arquivo_path?: string
          created_at?: string
          entidade?: string
          entidade_id?: string
          id?: string
          nome_original?: string
          tamanho?: number | null
          tipo_mime?: string | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      rotina_atividades: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          deleted_at: string | null
          descricao: string
          dias_semana: number[] | null
          frequencia: string
          id: string
          nome: string
          ordem: number
          periodo_mensal: string | null
          setor_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          descricao?: string
          dias_semana?: number[] | null
          frequencia: string
          id?: string
          nome: string
          ordem?: number
          periodo_mensal?: string | null
          setor_id?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          descricao?: string
          dias_semana?: number[] | null
          frequencia?: string
          id?: string
          nome?: string
          ordem?: number
          periodo_mensal?: string | null
          setor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotina_atividades_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "rotina_setores"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_avisos: {
        Row: {
          conteudo: string
          created_at: string
          criado_por: string | null
          id: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conteudo?: string
          created_at?: string
          criado_por?: string | null
          id?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          conteudo?: string
          created_at?: string
          criado_por?: string | null
          id?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      rotina_checkpoints: {
        Row: {
          atividade_id: string
          concluido_por: string | null
          created_at: string
          data: string
          id: string
        }
        ComputedFields: never
        Insert: {
          atividade_id: string
          concluido_por?: string | null
          created_at?: string
          data?: string
          id?: string
        }
        Update: {
          atividade_id?: string
          concluido_por?: string | null
          created_at?: string
          data?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotina_checkpoints_atividade_id_fkey"
            columns: ["atividade_id"]
            isOneToOne: false
            referencedRelation: "rotina_atividades"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_kpi_historico: {
        Row: {
          created_at: string
          id: string
          kpi_id: string
          mes: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kpi_id: string
          mes: string
          valor?: number
        }
        Update: {
          created_at?: string
          id?: string
          kpi_id?: string
          mes?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "rotina_kpi_historico_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "rotina_kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_kpis: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          ordem: number
          unidade: string
          updated_at: string
          valor_atual: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          ordem?: number
          unidade?: string
          updated_at?: string
          valor_atual?: number
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          ordem?: number
          unidade?: string
          updated_at?: string
          valor_atual?: number
        }
        Relationships: []
      }
      rotina_missao: {
        Row: {
          conteudo: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conteudo?: string
          id?: string
          updated_at?: string
        }
        Update: {
          conteudo?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      rotina_semanas: {
        Row: {
          created_at: string
          encerrado_por: string | null
          fim: string
          id: string
          inicio: string
          setor_id: string
          snapshot: NonNullable<Json>
          total_atividades: number
          total_concluidos: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encerrado_por?: string | null
          fim: string
          id?: string
          inicio: string
          setor_id: string
          snapshot?: NonNullable<Json>
          total_atividades?: number
          total_concluidos?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          encerrado_por?: string | null
          fim?: string
          id?: string
          inicio?: string
          setor_id?: string
          snapshot?: NonNullable<Json>
          total_atividades?: number
          total_concluidos?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotina_semanas_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "rotina_setores"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_setor_funcoes: {
        Row: {
          created_at: string
          funcao_valor: string
          id: string
          setor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          funcao_valor: string
          id?: string
          setor_id: string
        }
        Update: {
          created_at?: string
          funcao_valor?: string
          id?: string
          setor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotina_setor_funcoes_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "rotina_setores"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_setor_usuarios: {
        Row: {
          created_at: string
          id: string
          setor_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          setor_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          setor_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotina_setor_usuarios_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "rotina_setores"
            referencedColumns: ["id"]
          },
        ]
      }
      rotina_setores: {
        Row: {
          ativo: boolean
          cor: string
          created_at: string
          descricao: string
          icone: string
          id: string
          nome: string
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string
          created_at?: string
          descricao?: string
          icone?: string
          id?: string
          nome: string
          ordem?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string
          created_at?: string
          descricao?: string
          icone?: string
          id?: string
          nome?: string
          ordem?: number
          updated_at?: string
        }
        Relationships: []
      }
      rotina_tarefas: {
        Row: {
          concluido_em: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          descricao: string
          id: string
          nome: string
          prazo: string | null
          setor_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          descricao?: string
          id?: string
          nome: string
          prazo?: string | null
          setor_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          concluido_em?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          descricao?: string
          id?: string
          nome?: string
          prazo?: string | null
          setor_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rotina_tarefas_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "rotina_setores"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      tarefas: {
        Row: {
          categoria: Database["public"]["Enums"]["tarefa_categoria"]
          categoria_origem:
            | Database["public"]["Enums"]["tarefa_categoria"]
            | null
          codigo: string | null
          created_at: string
          deleted_at: string | null
          descricao_como: string | null
          descricao_porque: string | null
          estimativa_dias: number | null
          fim_previsto: string | null
          fim_real: string | null
          id: string
          inicio_previsto: string | null
          inicio_real: string | null
          ordem: number | null
          prioridade: Database["public"]["Enums"]["tarefa_prioridade"] | null
          projeto: string | null
          responsaveis: string | null
          solicitante: string | null
          status: Database["public"]["Enums"]["tarefa_status"]
          subtitulo: string | null
          tags: string | null
          tipo: Database["public"]["Enums"]["tarefa_tipo"] | null
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          categoria?: Database["public"]["Enums"]["tarefa_categoria"]
          categoria_origem?:
            | Database["public"]["Enums"]["tarefa_categoria"]
            | null
          codigo?: string | null
          created_at?: string
          deleted_at?: string | null
          descricao_como?: string | null
          descricao_porque?: string | null
          estimativa_dias?: number | null
          fim_previsto?: never
          fim_real?: string | null
          id?: string
          inicio_previsto?: string | null
          inicio_real?: string | null
          ordem?: number | null
          prioridade?: Database["public"]["Enums"]["tarefa_prioridade"] | null
          projeto?: string | null
          responsaveis?: string | null
          solicitante?: string | null
          status?: Database["public"]["Enums"]["tarefa_status"]
          subtitulo?: string | null
          tags?: string | null
          tipo?: Database["public"]["Enums"]["tarefa_tipo"] | null
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          categoria?: Database["public"]["Enums"]["tarefa_categoria"]
          categoria_origem?:
            | Database["public"]["Enums"]["tarefa_categoria"]
            | null
          codigo?: string | null
          created_at?: string
          deleted_at?: string | null
          descricao_como?: string | null
          descricao_porque?: string | null
          estimativa_dias?: number | null
          fim_previsto?: never
          fim_real?: string | null
          id?: string
          inicio_previsto?: string | null
          inicio_real?: string | null
          ordem?: number | null
          prioridade?: Database["public"]["Enums"]["tarefa_prioridade"] | null
          projeto?: string | null
          responsaveis?: string | null
          solicitante?: string | null
          status?: Database["public"]["Enums"]["tarefa_status"]
          subtitulo?: string | null
          tags?: string | null
          tipo?: Database["public"]["Enums"]["tarefa_tipo"] | null
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tipos_usuario_config: {
        Row: {
          ativo: boolean
          campos_schema: NonNullable<Json>
          created_at: string
          id: string
          nome: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          campos_schema?: NonNullable<Json>
          created_at?: string
          id?: string
          nome: string
          role?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          campos_schema?: NonNullable<Json>
          created_at?: string
          id?: string
          nome?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      toyota_estoque_veiculos: {
        Row: {
          ano_fabricacao: number | null
          ano_modelo: number | null
          aprovado_em: string | null
          aprovado_por: string | null
          aprovado_toyota_em: string | null
          certificado_pdf_path: string | null
          certificado_uploaded_at: string | null
          chassi: string
          chassi_resumido: string | null
          checklist_data: Json | null
          checklist_itens: Json | null
          checklist_pdf_path: string | null
          codigo_tcuv: string | null
          created_at: string
          dados_originais: Json | null
          dossie_enviado_em: string | null
          dossie_pdf_path: string | null
          elegibilidade: string | null
          enviado_central_em: string | null
          enviado_posvendas_em: string | null
          enviado_toyota_em: string | null
          external_id: string | null
          filial_destino_id: string | null
          filial_id: string
          fonte_importacao: string
          health_check_pdf_path: string | null
          health_check_uploaded_at: string | null
          hsv_analisado_em: string | null
          hsv_analisado_por: string | null
          hsv_observacoes_preparador: string | null
          hsv_os_ajustes: string[]
          hsv_revisoes_pendentes: string[]
          hsv_status: string
          id: string
          importado_em: string
          laudo_arquivo_path: string | null
          laudo_url: string | null
          marca: string | null
          modelo: string | null
          motivo_reprovacao: string | null
          observacao_toyota: string | null
          origem: string | null
          placa: string | null
          posvendas_finalizado_em: string | null
          posvendas_finalizado_por: string | null
          posvendas_km: number | null
          quilometragem: number | null
          resultado_laudo: string | null
          retorno_toyota_em: string | null
          status_aprovacao: string
          status_cautelar: string | null
          ultimo_envio_toyota_em: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ano_fabricacao?: number | null
          ano_modelo?: number | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          aprovado_toyota_em?: string | null
          certificado_pdf_path?: string | null
          certificado_uploaded_at?: string | null
          chassi: string
          chassi_resumido?: string | null
          checklist_data?: Json | null
          checklist_itens?: Json | null
          checklist_pdf_path?: string | null
          codigo_tcuv?: string | null
          created_at?: string
          dados_originais?: Json | null
          dossie_enviado_em?: string | null
          dossie_pdf_path?: string | null
          elegibilidade?: string | null
          enviado_central_em?: string | null
          enviado_posvendas_em?: string | null
          enviado_toyota_em?: string | null
          external_id?: string | null
          filial_destino_id?: string | null
          filial_id: string
          fonte_importacao?: string
          health_check_pdf_path?: string | null
          health_check_uploaded_at?: string | null
          hsv_analisado_em?: string | null
          hsv_analisado_por?: string | null
          hsv_observacoes_preparador?: string | null
          hsv_os_ajustes?: string[]
          hsv_revisoes_pendentes?: string[]
          hsv_status?: string
          id?: string
          importado_em?: string
          laudo_arquivo_path?: string | null
          laudo_url?: string | null
          marca?: string | null
          modelo?: string | null
          motivo_reprovacao?: string | null
          observacao_toyota?: string | null
          origem?: string | null
          placa?: string | null
          posvendas_finalizado_em?: string | null
          posvendas_finalizado_por?: string | null
          posvendas_km?: number | null
          quilometragem?: number | null
          resultado_laudo?: string | null
          retorno_toyota_em?: string | null
          status_aprovacao?: string
          status_cautelar?: string | null
          ultimo_envio_toyota_em?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ano_fabricacao?: number | null
          ano_modelo?: number | null
          aprovado_em?: string | null
          aprovado_por?: string | null
          aprovado_toyota_em?: string | null
          certificado_pdf_path?: string | null
          certificado_uploaded_at?: string | null
          chassi?: string
          chassi_resumido?: string | null
          checklist_data?: Json | null
          checklist_itens?: Json | null
          checklist_pdf_path?: string | null
          codigo_tcuv?: string | null
          created_at?: string
          dados_originais?: Json | null
          dossie_enviado_em?: string | null
          dossie_pdf_path?: string | null
          elegibilidade?: string | null
          enviado_central_em?: string | null
          enviado_posvendas_em?: string | null
          enviado_toyota_em?: string | null
          external_id?: string | null
          filial_destino_id?: string | null
          filial_id?: string
          fonte_importacao?: string
          health_check_pdf_path?: string | null
          health_check_uploaded_at?: string | null
          hsv_analisado_em?: string | null
          hsv_analisado_por?: string | null
          hsv_observacoes_preparador?: string | null
          hsv_os_ajustes?: string[]
          hsv_revisoes_pendentes?: string[]
          hsv_status?: string
          id?: string
          importado_em?: string
          laudo_arquivo_path?: string | null
          laudo_url?: string | null
          marca?: string | null
          modelo?: string | null
          motivo_reprovacao?: string | null
          observacao_toyota?: string | null
          origem?: string | null
          placa?: string | null
          posvendas_finalizado_em?: string | null
          posvendas_finalizado_por?: string | null
          posvendas_km?: number | null
          quilometragem?: number | null
          resultado_laudo?: string | null
          retorno_toyota_em?: string | null
          status_aprovacao?: string
          status_cautelar?: string | null
          ultimo_envio_toyota_em?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "toyota_estoque_veiculos_filial_destino_id_fkey"
            columns: ["filial_destino_id"]
            isOneToOne: false
            referencedRelation: "toyota_filiais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "toyota_estoque_veiculos_filial_id_fkey"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "toyota_patios"
            referencedColumns: ["id"]
          },
        ]
      }
      toyota_filiais: {
        Row: {
          ativo: boolean
          created_at: string
          dealer_number: string | null
          id: string
          nome: string
          nome_bi_toyota: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          dealer_number?: string | null
          id?: string
          nome: string
          nome_bi_toyota?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          dealer_number?: string | null
          id?: string
          nome?: string
          nome_bi_toyota?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      toyota_importacoes: {
        Row: {
          arquivo_nome: string | null
          arquivo_path: string | null
          created_at: string
          filial_id: string | null
          id: string
          mensagem: string | null
          status: string
          tipo: string
          total_ignorados: number | null
          total_linhas: number | null
          total_salvos: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          arquivo_path?: string | null
          created_at?: string
          filial_id?: string | null
          id?: string
          mensagem?: string | null
          status: string
          tipo: string
          total_ignorados?: number | null
          total_linhas?: number | null
          total_salvos?: number | null
          user_id?: string | null
        }
        Update: {
          arquivo_nome?: string | null
          arquivo_path?: string | null
          created_at?: string
          filial_id?: string | null
          id?: string
          mensagem?: string | null
          status?: string
          tipo?: string
          total_ignorados?: number | null
          total_linhas?: number | null
          total_salvos?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "toyota_importacoes_filial_id_fkey"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "toyota_patios"
            referencedColumns: ["id"]
          },
        ]
      }
      toyota_patios: {
        Row: {
          ativo: boolean
          created_at: string
          filial_id: string | null
          id: string
          nome: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          filial_id?: string | null
          id?: string
          nome: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          filial_id?: string | null
          id?: string
          nome?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "toyota_patios_filial_id_fkey"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "toyota_filiais"
            referencedColumns: ["id"]
          },
        ]
      }
      toyota_revisoes: {
        Row: {
          certificacao: boolean | null
          chassi: string
          consultor_seminovos: string
          created_at: string | null
          data_abertura_os: string | null
          data_aprovacao: string | null
          data_execucao_concluida: string | null
          data_finalizacao: string | null
          data_inicio_execucao: string | null
          filial_id: string | null
          gestora_id: string | null
          id: string
          km_atual: number | null
          km_validado_mecanico: number | null
          link_health_check: string | null
          link_pdf_certificacao: string | null
          link_pdf_revalidacao: string | null
          mecanico_id: string | null
          modelo: string
          numero_os: string | null
          observacao_finalizacao: string | null
          observacao_gestora: string | null
          observacao_mecanico: string | null
          observacao_pos_vendas: string | null
          observacao_seminovos: string | null
          placa: string
          prioridade: string | null
          responsavel_pos_vendas_id: string | null
          revisao: boolean | null
          solicitante_id: string | null
          status: Database["public"]["Enums"]["toyota_revisao_status"] | null
          tipo_os: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          certificacao?: boolean | null
          chassi: string
          consultor_seminovos: string
          created_at?: string | null
          data_abertura_os?: string | null
          data_aprovacao?: string | null
          data_execucao_concluida?: string | null
          data_finalizacao?: string | null
          data_inicio_execucao?: string | null
          filial_id?: string | null
          gestora_id?: string | null
          id?: string
          km_atual?: number | null
          km_validado_mecanico?: number | null
          link_health_check?: string | null
          link_pdf_certificacao?: string | null
          link_pdf_revalidacao?: string | null
          mecanico_id?: string | null
          modelo: string
          numero_os?: string | null
          observacao_finalizacao?: string | null
          observacao_gestora?: string | null
          observacao_mecanico?: string | null
          observacao_pos_vendas?: string | null
          observacao_seminovos?: string | null
          placa: string
          prioridade?: string | null
          responsavel_pos_vendas_id?: string | null
          revisao?: boolean | null
          solicitante_id?: string | null
          status?: Database["public"]["Enums"]["toyota_revisao_status"] | null
          tipo_os?: string | null
          updated_at?: string | null
        }
        Update: {
          certificacao?: boolean | null
          chassi?: string
          consultor_seminovos?: string
          created_at?: string | null
          data_abertura_os?: string | null
          data_aprovacao?: string | null
          data_execucao_concluida?: string | null
          data_finalizacao?: string | null
          data_inicio_execucao?: string | null
          filial_id?: string | null
          gestora_id?: string | null
          id?: string
          km_atual?: number | null
          km_validado_mecanico?: number | null
          link_health_check?: string | null
          link_pdf_certificacao?: string | null
          link_pdf_revalidacao?: string | null
          mecanico_id?: string | null
          modelo?: string
          numero_os?: string | null
          observacao_finalizacao?: string | null
          observacao_gestora?: string | null
          observacao_mecanico?: string | null
          observacao_pos_vendas?: string | null
          observacao_seminovos?: string | null
          placa?: string
          prioridade?: string | null
          responsavel_pos_vendas_id?: string | null
          revisao?: boolean | null
          solicitante_id?: string | null
          status?: Database["public"]["Enums"]["toyota_revisao_status"] | null
          tipo_os?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "toyota_revisoes_filial_id_fkey"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "toyota_filiais"
            referencedColumns: ["id"]
          },
        ]
      }
      toyota_usuario_filial: {
        Row: {
          created_at: string
          filial_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filial_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          filial_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "toyota_usuario_filial_filial_id_fkey1"
            columns: ["filial_id"]
            isOneToOne: false
            referencedRelation: "toyota_filiais"
            referencedColumns: ["id"]
          },
        ]
      }
      toyota_usuario_patio: {
        Row: {
          created_at: string
          id: string
          patio_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          patio_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          patio_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "toyota_usuario_filial_filial_id_fkey"
            columns: ["patio_id"]
            isOneToOne: false
            referencedRelation: "toyota_patios"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      usuarios_sistema: {
        Row: {
          ativo: boolean
          campos_customizados: NonNullable<Json>
          cnpj: string | null
          created_at: string
          empresa_id: string | null
          id: string
          modulos: string[]
          password_hash: string
          pode_criar_admin: boolean
          role: string
          status: string
          tipo_usuario: string | null
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          campos_customizados?: NonNullable<Json>
          cnpj?: string | null
          created_at?: string
          empresa_id?: string | null
          id?: string
          modulos?: string[]
          password_hash: string
          pode_criar_admin?: boolean
          role?: string
          status?: string
          tipo_usuario?: string | null
          updated_at?: string
          username: string
        }
        Update: {
          ativo?: boolean
          campos_customizados?: NonNullable<Json>
          cnpj?: string | null
          created_at?: string
          empresa_id?: string | null
          id?: string
          modulos?: string[]
          password_hash?: string
          pode_criar_admin?: boolean
          role?: string
          status?: string
          tipo_usuario?: string | null
          updated_at?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_sistema_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      tipos_usuario_publicos: {
        Row: {
          ativo: boolean | null
          campos_schema: Json | null
          id: string | null
          nome: string | null
          role: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          campos_schema?: Json | null
          id?: string | null
          nome?: string | null
          role?: string | null
        }
        Update: {
          ativo?: boolean | null
          campos_schema?: Json | null
          id?: string | null
          nome?: string | null
          role?: string | null
        }
        Relationships: []
      }
      usuarios_sistema_public: {
        Row: {
          ativo: boolean | null
          campos_customizados: Json | null
          cnpj: string | null
          created_at: string | null
          empresa_id: string | null
          id: string | null
          modulos: string[] | null
          pode_criar_admin: boolean | null
          role: string | null
          status: string | null
          tipo_usuario: string | null
          updated_at: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          campos_customizados?: Json | null
          cnpj?: string | null
          created_at?: string | null
          empresa_id?: string | null
          id?: string | null
          modulos?: string[] | null
          pode_criar_admin?: boolean | null
          role?: string | null
          status?: string | null
          tipo_usuario?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          ativo?: boolean | null
          campos_customizados?: Json | null
          cnpj?: string | null
          created_at?: string | null
          empresa_id?: string | null
          id?: string | null
          modulos?: string[] | null
          pode_criar_admin?: boolean | null
          role?: string | null
          status?: string | null
          tipo_usuario?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_sistema_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      can_access_chamado: { Args: { _chamado_id: string }; Returns: boolean }
      can_access_documentos_object: {
        Args: { _name: string }
        Returns: boolean
      }
      has_filial: {
        Args: { _filial_id: string; _user_id: string }
        Returns: boolean
      }
      has_modulo: { Args: { _mod: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      importar_webmotors: {
        Args: { _arquivo: string; _itens: Json; _usuario_nome: string }
        Returns: number
      }
      is_central_compras: { Args: Record<PropertyKey, never>; Returns: boolean }
      prep_dashboard_limpar_historico: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      purge_old_trash: { Args: Record<PropertyKey, never>; Returns: undefined }
      repasse_alerta_ciente: {
        Args: { _id: string; _observacao: string }
        Returns: undefined
      }
      repasse_aprovar_preco: {
        Args: { _preco: number; _veiculo_id: string }
        Returns: string
      }
      repasse_atualizar_status: {
        Args: { _imp: string; _vazio_sem_base?: boolean }
        Returns: undefined
      }
      repasse_definir_regra_ativa: {
        Args: { _id: string; _tipo: string }
        Returns: undefined
      }
      repasse_excluir_importacao: {
        Args: { _imp: string; _linhas_estoque?: Json }
        Returns: Json
      }
      repasse_gravar_estrategia: {
        Args: { _itens: Json; _limpar?: boolean }
        Returns: number
      }
      repasse_importar: {
        Args: {
          _arquivo: string
          _linhas: Json
          _mensagens?: Json
          _referencia: string
          _tipo: string
        }
        Returns: string
      }
      repasse_listar_usuarios: {
        Args: Record<PropertyKey, never>
        Returns: {
          nome: string
          perfil: string
          user_id: string
        }[]
      }
      repasse_marcar_anunciado: {
        Args: { _veiculo_id: string }
        Returns: string
      }
      repasse_matriz_importar: {
        Args: {
          _arquivo: string
          _colunas: string[]
          _erros: Json
          _linhas: Json
          _tipo: string
        }
        Returns: string
      }
      repasse_nivel: { Args: Record<PropertyKey, never>; Returns: number }
      repasse_normalizar_placa: { Args: { _p: string }; Returns: string }
      repasse_observacao_adicionar: {
        Args: { _texto: string; _veiculo_id: string }
        Returns: string
      }
      repasse_observacao_excluir: { Args: { _id: string }; Returns: undefined }
      repasse_registrar_falha: {
        Args: {
          _arquivo: string
          _linhas: number
          _mensagem: string
          _tipo: string
        }
        Returns: string
      }
      repasse_salvar_regra: {
        Args: {
          _ativar: boolean
          _configuracao: Json
          _nome: string
          _tipo: string
        }
        Returns: string
      }
      user_has_setor: {
        Args: { p_setor_id: string; p_user_id?: string }
        Returns: boolean
      }
      user_setores: {
        Args: { p_user_id?: string }
        Returns: {
          setor_cor: string
          setor_id: string
          setor_nome: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      tarefa_categoria: "backlog" | "roadmap" | "historico" | "solicitacao"
      tarefa_prioridade: "Baixa" | "Média" | "Alta"
      tarefa_status: "Não iniciada" | "Em andamento" | "Concluído"
      tarefa_tipo:
        | "Reunião"
        | "Treinamento"
        | "Desenho"
        | "Estudo de caso"
        | "Outro"
      toyota_revisao_status:
        | "aguardando_aprovacao"
        | "aprovado_pos_vendas"
        | "devolvido_seminovos"
        | "os_aberta"
        | "em_execucao"
        | "aguardando_documentos"
        | "finalizado"
        | "cancelado"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      tarefa_categoria: ["backlog", "roadmap", "historico", "solicitacao"],
      tarefa_prioridade: ["Baixa", "Média", "Alta"],
      tarefa_status: ["Não iniciada", "Em andamento", "Concluído"],
      tarefa_tipo: [
        "Reunião",
        "Treinamento",
        "Desenho",
        "Estudo de caso",
        "Outro",
      ],
      toyota_revisao_status: [
        "aguardando_aprovacao",
        "aprovado_pos_vendas",
        "devolvido_seminovos",
        "os_aberta",
        "em_execucao",
        "aguardando_documentos",
        "finalizado",
        "cancelado",
      ],
    },
  },
} as const
