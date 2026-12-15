# Ponto de Inflexão — NEXXUS Transportes (Fase de Enxugamento & Polimento)

**Objetivo Estratégico:** Parar de expandir o número de módulos e focar na maturação do produto do ponto de vista de um **comprador real** (Diretor/Proprietário de uma transportadora em Angola). Menos ruído visual, 100% coerência local, dados unificados em tempo real e prontidão comercial para arranque no "Dia 1".

---

## Diagnóstico de Produto (Perspetiva do Consumidor)

- **Amplitude funcional atual:** Já cobre ~95% do que uma transportadora pesada em Angola necessita (Comercial, AGT & Liquidez, Planeamento, Frota & CMMS, Armazém/WMS, RH completo LGT 12/23 e Auditoria Anti-Fraude).
- **Principal risco atual:** Complexidade excessiva, abas redundantes e pequenos detalhes incoerentes (como rotas de Portugal/Espanha no GPS) reduzem a confiança na demonstração e assustam o cliente quanto à adoção pela equipa operacional.
- **Diretriz:** **Consolidar, enxugar e polir** — cada ponto abaixo deve ser concluído e marcado como `[x]` neste documento antes de avançar para o seguinte.

---

## Roteiro de Execução (Por Ordem de Maior Impacto Imediato)

### [x] Ponto 1 — 100% Coerência Geográfica & Linguística Angola
- **Estado:** Concluído — Corredores GPS migrados para Angola (**EN100 Luanda–Lobito–Huambo–Lubango** e **EN230 Luanda–Malanje–Saurimo**), mapa Google Maps e projeção SVG centrados em Angola, hemisfério WGS84 corrigido (`S/E`), sementes de telemetria migradas com auto-saneamento de caches antigos e formatação `pt-AO`.
- **Porquê (Impacto no cliente):** Quebra imediata de confiança numa demonstração quando um ERP focado em Angola (Kz, AGT, IRT, INSS) exibe corredores de Lisboa, Porto e Madrid no mapa GPS.
- **Ações:**
  - Substituir todos os corredores simulados e coordenadas GPS europeias por corredores rodoviários reais de Angola (**Luanda ↔ Lobito EN100**, **Luanda ↔ Saurimo EN230**, **Lobito ↔ Huambo ↔ Lubango**, **Luanda ↔ Soyo**).
  - Centrar os mapas interativos em Angola (Luanda / Rede Nacional) e alinhar zonas, geofences e nomes de paragens/portos/bases (Porto de Luanda, Base Viana, Porto do Lobito, Terminal Huambo, Saurimo, Lubango).
  - Eliminar referências residuais a Portugal/Euros (`€`, `Lisboa`, `Madrid`, `IRS`) em ecrãs visíveis ao utilizador.

---

### [x] Ponto 2 — Unificação & Enxugamento do Armazém/WMS, GPS e Ficheiros Órfãos
- **Estado:** Concluído — Armazém reorganizado para 6 abas principais integradas ao CMMS e à DRE (arranque direto em `Catálogo & Stock OEM`), abas experimentais do servidor WMS encapsuladas em alternador opcional `WMS Avançado (Multi-Armazém)`, GPS unificado num único módulo com mapa interativo em Operações, barra lateral/breadcrumbs alinhados (incluindo `Gabinete do Diretor de RH`) e ficheiros órfãos (`MotoristasStation.tsx`, `ProformaStation.tsx`) removidos.
- **Porquê (Impacto no cliente):** 10 abas no Armazém divididas entre dois motores desconectados geram confusão imediata no Fiel de Armazém; ter dois ecrãs de GPS e ficheiros mortos aumenta a complexidade sem valor.
- **Ações:**
  - Reorganizar o **Armazém & WMS** com um fluxo principal limpo, linear e 100% integrado ao CMMS e à DRE (`1. Catálogo & Stock`, `2. Entradas & Compras`, `3. Saídas CMMS`, `4. Custos & DRE`, `5. Inventário`, `6. Fornecedores`), movendo as abas avançadas experimentais do servidor WMS (`0–0D`) para um modo opcional colapsável ("Modo WMS Avançado / Multi-Armazém") para não sobrecarregar a operação diária.
  - Alinhar a barra de navegação de Pólos com as abas simplificadas do Armazém.
  - Remover duplicação de vista GPS no menu superior (encaminhando para o módulo unificado de GPS & Telemetria em Operações) e eliminar componentes órfãos já substituídos (`MotoristasStation.tsx`, `ProformaStation.tsx`).

---

### [x] Ponto 3 — Experiência de "Dia 1" (Onboarding & Configuração da Empresa)
- **Estado:** Concluído — Criado serviço `companyConfigService` (localStorage + Firestore `companyConfig/primary` + auditoria no Audit Log) e modal **Configuração da Empresa & Dia 1** acessível no cabeçalho executivo (substituindo o botão técnico `Seeds`) e em Governação Core. Permite configurar Razão Social, Nome Comercial, NIF, Morada, Banco/IBAN, Série AGT, Logotipo e acionar **Iniciar Base Limpa (Modo Produção)** com confirmação protegida ou **Restaurar Dados de Demonstração**. Identidade da empresa refletida dinamicamente no cabeçalho, menu lateral, documentos PDF e Faturação/SAF-T AO AGT.
- **Porquê (Impacto no cliente):** Dados fictícios vendem na demo, mas no dia da compra o cliente precisa imediatamente de configurar a sua própria empresa (Logotipo, Razão Social, NIF, IBAN, Série Fiscal AGT) e arrancar com uma base limpa.
- **Ações:**
  - Criar serviço `companyConfigService` persistido em Firestore + localStorage e auditado no Audit Log.
  - Criar painel **Configuração da Empresa & Arranque Dia 1** acessível diretamente no cabeçalho/Governação (Razão Social, NIF, Morada, Contactos, IBAN, Série AGT, Logotipo).
  - Implementar botão protegido **"Iniciar Base Limpa (Modo Produção)"** (limpa dados fictícios de demonstração mantendo utilizador admin e configuração da empresa) e opção **"Restaurar Dados de Demonstração"** para testes comerciais.
  - Refletir dinamicamente o nome/NIF/IBAN da empresa configurada na interface principal e nos documentos/cabeçalhos.

---

### [x] Ponto 4 — Sincronização Cloud Unificada (Firestore) & Segurança de Produção
- **Estado:** Concluído — Sincronização bidirecional Firestore ativada no arranque e em todas as operações de **Armazém/WMS** (`warehouseItems`, `warehouseMovements`), **Tarifas & Modalidades** (`system_config`), **Configuração da Empresa** (`companyConfig`), **Rotas Contratuais** (`routesPricing`) e **Audit Log** (`auditLogs`). `firebase-blueprint.json` atualizado com todas as coleções ativas e `firestore.rules` endurecido + publicado em produção com default-deny global, validação de IDs/esquema e **imutabilidade real a nível de servidor** (`allow update, delete: if false;`) para `auditLogs`, `warehouseMovements`, `directorAiActions` e registos fiscais protegidos contra eliminação.
- **Porquê (Impacto no cliente):** Uma transportadora tem equipa em Talatona, oficina em Viana e motoristas na estrada. Os dados têm de sincronizar entre dispositivos e o registo anti-fraude tem de ser verdadeiramente imutável na base de dados.
- **Ações:**
  - Garantir sincronização Firestore bidirecional nas alterações de Armazém, Tarifas/Rotas, Configuração da Empresa e Auditoria.
  - Endurecer `firestore.rules` garantindo **imutabilidade real a nível de servidor** para `auditLogs` (`allow update, delete: if false;`) e regras estruturadas para as novas coleções (`companyConfig`, `hrJobOpenings`, `hrPerformanceReviews`, `hrTrainings`, `warehouseItems`).
  - Documentar no `firebase-blueprint.json` todas as novas coleções e fazer deploy das regras atualizadas se aplicável.

---

### [x] Ponto 5 — Modo Operacional Simplificado para Terreno (Telemóvel / 3G)
- **Estado:** Concluído — Adicionado aviso discreto de rede/offline em `App.tsx` (invisível enquanto há rede, exibido imediatamente quando o sinal 3G/4G cai em estrada e com confirmação breve ao reconectar) e painel **Modo Terreno (1 Clique)** no `ShiftActionCenter.tsx` com botões grandes otimizados para telemóvel adaptados aos perfis de **Motorista**, **Chefe de Oficina** e **Fiel de Armazém**, além de filtragem de alertas sem ruído executivo para motoristas.
- **Porquê (Impacto no cliente):** Diretores gostam de dashboards completos; motoristas, mecânicos e fiéis de armazém precisam de 3–4 botões diretos no telemóvel e aviso claro quando a rede 3G cai na estrada.
- **Ações:**
  - Adicionar indicador discreto de estado de rede/offline (`Sem ligação — alterações guardadas localmente`) quando o dispositivo perder conectividade em estrada.
  - Refinar a experiência inicial dos perfis operacionais (`motorista`, `chefe_oficina`, `fiel_armazem`) com atalhos diretos de 1 clique para as 3 tarefas críticas do turno (sem ruído executivo desnecessário).

---

## Registo de Progresso
- **[x] Ponto 1 concluído:** 100% coerência geográfica Angola (corredores EN100/EN230, Google Maps, SVG, hemisfério S/E e auto-saneamento de telemetria).
- **[x] Ponto 2 concluído:** Unificação do Armazém/WMS (6 abas principais + modo avançado opcional), GPS consolidado, breadcrumbs/sidebar alinhados e componentes órfãos eliminados.
- **[x] Ponto 3 concluído:** Experiência "Dia 1" com `companyConfigService`, modal de Identidade/NIF/IBAN/Logotipo, arranque seguro em Base Limpa (Modo Produção) e propagação dinâmica em UI, PDFs e SAF-T AO.
- **[x] Ponto 4 concluído:** Sincronização Cloud unificada (WMS, Tarifas, Empresa, Rotas, Auditoria), `firebase-blueprint.json` atualizado e `firestore.rules` endurecido e publicado (Audit Log imutável no servidor).
- **[x] Ponto 5 concluído:** Aviso discreto de modo offline/3G em estrada e painel simplificado de 1 clique em `ShiftActionCenter` para Motorista, Chefe de Oficina e Fiel de Armazém.
- **Fase de Enxugamento & Polimento 100% Concluída (5/5).**
