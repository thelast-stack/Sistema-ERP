# MANUAL COMPLETO DO UTILIZADOR — NEXXUS TRANSPORTES (ANGOLA)

> **Guia Definitivo de Domínio Total (100% do Sistema)**
> Concebido para que **qualquer pessoa** — mesmo sem experiência prévia em sistemas informáticos ou ERPs — consiga operar, gerir, auditar e dominar **cada página, pólo, módulo, aba, botão, fluxo e documento** do NEXXUS Transportes.

---

## Como Ler e Usar Este Manual

Não precisa de decorar este manual de uma só vez. Ele está organizado exatamente na **mesma ordem** em que o sistema aparece no ecrã: da página de entrada até ao último botão de governação executiva.

### Pequeno Dicionário para Principiantes (Sem Linguagem Complicada)

| Termo no Ecrã | O que significa na prática |
| :--- | :--- |
| **Pólo / Área** | É o "departamento" principal do sistema (ex.: Comercial, Operações, Frota, Armazém, RH, Governação). |
| **Módulo** | É a ferramenta de trabalho dentro de um Pólo (ex.: dentro de Frota existem os módulos *Gestão de Frota*, *CMMS Oficina*, *Checklist*, *Combustível* e *Pneus*). |
| **Aba (Sub-aba)** | São os separadores horizontais no topo de um módulo para alternar tarefas sem sair da mesma página. |
| **Modal / Pop-up** | É uma janela que abre por cima do ecrã para preencher um formulário ou ver um detalhe. Pode fechá-la clicando no **X** ou na tecla **Esc**. |
| **AGT / SAF-T AO** | Administração Geral Tributária de Angola e o ficheiro fiscal XML oficial exigido pela legislação angolana (Decreto Presidencial 71/25 e DE 683/25). |
| **CMMS** | Sistema de gestão da oficina e manutenção dos camiões (Ordens de Trabalho — OTs). |
| **VOR** | *Vehicle Off Road* — significa **Viatura Imobilizada** (não pode sair para a estrada por avaria ou reprovação de segurança). |
| **WMS** | Sistema de gestão do Armazém Central (peças, entradas, saídas, stock e inventário). |
| **PMP** | Preço Médio Ponderado — o valor médio real de uma peça no armazém, recalculado automaticamente sempre que compra material novo. |
| **POD** | *Proof of Delivery* — Comprovativo Digital de Entrega da carga assinado no destino. |
| **CPK** | Custo por Quilómetro — quanto custa realmente à empresa cada quilómetro rodado (gasóleo + pneus + oficina + motorista). |
| **DRE** | Demonstração de Resultados — o resumo financeiro do que entrou (fretes) menos o que saiu (custos) para saber o lucro real. |
| **RBAC** | Controlo de Acessos por Perfil — garante que um motorista não vê salários nem faturas e que cada função acede apenas ao que precisa. |
| **Audit Log** | Registo Anti-Fraude imutável — guarda automaticamente **quem alterou o quê, quando, o valor antigo, o valor novo e o motivo**. |

---

# CAPÍTULO 1 — PÁGINA INICIAL & AUTENTICAÇÃO (COMO ENTRAR)

Ao abrir o NEXXUS no computador ou no telemóvel, aparece a **Tela de Autenticação Corporativa**. Não precisa de e-mail para entrar: o sistema funciona com **2 Pontos de Acesso** simples.

## 1.1 Os 2 Pontos de Acesso
1. **1.º Ponto — Número de Funcionário (ID de Acesso):** Código único atribuído a cada trabalhador (ex.: `NX-001`, `RH-001`, `COM-001`, `OPE-001`, `MOT-001`, `MEC-001`).
2. **2.º Ponto — Código Único / Palavra-passe Individual (PIN):** Senha pessoal emitida pelos Recursos Humanos (nas contas iniciais de demonstração o PIN padrão é `123456`).

### Atalho Rápido de Seleção (Cartões de Colaboradores)
Por cima do formulário existe uma faixa horizontal **Colaboradores Ativos**. Se clicar num cartão (por exemplo, *Eliseu · NX-001*), o sistema preenche automaticamente o ID e mostra um resumo do nível de permissão daquele cargo antes de clicar no botão amarelo **ENTRAR COMO...**.

## 1.2 Botões Especiais da Tela de Login
- **`Modo Fundador (1)` / `Demo Staff`** (canto superior direito do cartão de login):
  - **Modo Fundador (1):** Deixa apenas o Diretor Geral (`NX-001`) ativo — ideal para uma empresa real que quer começar do zero e cadastrar a sua própria equipa de RH e colaboradores.
  - **Demo Staff:** Carrega a equipa de demonstração pré-configurada com todos os perfis para testes e formação.
- **`Rastrear Carga com Código de Envio (Portal Público)`** (botão abaixo de Entrar, quando disponível): Permite a qualquer cliente acompanhar uma carga usando o código de envio (`NX-...`) sem precisar de palavra-passe.

## 1.3 Alteração Obrigatória de Palavra-passe no 1.º Login
Sempre que o RH criar um colaborador novo com PIN provisório (`123456`), no **primeiro acesso** o sistema bloqueia a entrada com uma janela de segurança **Alteração Obrigatória de Palavra-passe**:
1. Escreva uma **Nova Palavra-passe Pessoal** (mínimo 4 caracteres; não pode ser `123456`).
2. Repita-a em **Confirmar Nova Palavra-passe**.
3. Clique em **Ativar Conta & Entrar**.

> **Nota sobre "Apenas Registo RH":** Se tentar entrar com o ID de um colaborador que não tem permissão informática (por exemplo, um estivador `AUX-001` cadastrado apenas para folha salarial e medicina no trabalho), o sistema mostra um aviso vermelho *"Sem Permissão de Acesso ao Sistema"*. Isso é normal e protege a empresa.

## 1.4 Tabela de Perfis de Demonstração e o que Cada Cargo Pode Ver

| ID de Acesso | Nome (Demo) | Cargo / Perfil | PIN Inicial | O que pode aceder no sistema |
| :--- | :--- | :--- | :---: | :--- |
| **`NX-001`** | Eliseu Makai | Diretor Geral Executivo | `123456` | **Tudo (100%)** + Alçadas + IA do Diretor + Configuração Empresa/Dia 1 + Auditoria Anti-Fraude. |
| **`RH-001`** | Dra. Nair Cassoma | Gestora Sénior de RH | `123456` | Acesso exclusivo e completo ao **Pólo de RH & Pessoal** (9 abas: admissões, folha IRT, férias, medicina, Direção RH). |
| **`COM-001`** | Bruno Fernandes | Gestor Comercial | `123456` | **Portal do Cliente**, **Comercial & Cotações** e **Proformas & Facturação AGT**. |
| **`OPE-001`** | Carlos Bento | Coordenador de Operações | `123456` | Planeamento & Despacho, GPS, Ocorrências, Frota, Checklists, Combustível e Armazém. |
| **`MOT-001`** | Tiago Manuel Ferreira | Motorista Pesados TIR | `123456` | Acesso exclusivo e simplificado à **App do Motorista** e atalhos de terreno. |
| **`MEC-001`** a **`MEC-005`** | Eng. Mário Silva e Equipa | Chefe de Oficina / Mecânicos | `123456` | Oficina **CMMS**, Frota, Checklists, Pneus e requisições ao Armazém. |
| **`AUX-001`** | António Kapita | Ajudante / Estivador | *(Sem login)* | Apenas registo administrativo em RH (salários, férias, medicina no trabalho). |

---

# CAPÍTULO 2 — ANATOMIA DO ECRÃ PRINCIPAL & ARRANQUE "DIA 1"

Depois de entrar, o ecrã divide-se em **4 zonas fixas** que funcionam sempre da mesma maneira em todo o sistema:

## 2.1 Barra Superior (Cabeçalho Executivo)
Da esquerda para a direita, encontra sempre:
1. **Botão `ÁREAS · 8 Áreas`:** Abre o menu completo com todas as Áreas e Sub-Áreas (funciona em computador, tablet e telemóvel).
2. **Caminho de Navegação (Breadcrumb):** Mostra o **Nome da Sua Empresa** › **Área Atual** › **Módulo/Aba Atual** (para nunca se perder).
3. **Barra de Pesquisa Global (`Ctrl K` / `Cmd K`):** Clique aqui (ou prima `Ctrl + K` no teclado) para encontrar instantaneamente qualquer **matrícula de viatura**, **nome de motorista**, **código de carga (`NX-...`)** ou **número de fatura** — e saltar diretamente para lá com 1 clique.
4. **Indicador `SISTEMA ATIVO · AGT OK`:** Confirma que o módulo fiscal AGT está operacional.
5. **Botão `Mensagens` (e Botão Flutuante `RÁDIO & MENSAGENS` no canto inferior direito):** Abre o **Comunicador Interno** com canais por departamento (`#geral`, `#operacoes`, `#motoristas`, `#oficina`, `#comercial`, `#rh`) e mensagens diretas entre colegas. O número amarelo mostra quantas mensagens por ler tem.
6. **Sino de Compras & Armazém (`GlobalProcurementBell`):** Mostra alertas em tempo real de pedidos de compra pendentes, pagamentos e chegadas de peças ao Armazém.
7. **Botão `IA do Diretor`** *(exclusivo Diretor Geral)*: Atalho direto para o Orquestrador de IA.
8. **Botão `Instalar App` (PWA):** Permite instalar o NEXXUS no telemóvel ou computador como uma aplicação normal (ícone no ecrã inicial).
9. **Botão `Empresa`** *(exclusivo Diretor Geral)*: Abre a janela **Configuração da Empresa & Dia 1** (ver secção 2.5 abaixo). Ponto **âmbar** = Modo Demonstração; ponto **verde** = Modo Produção.
10. **Crachá do Utilizador & Botão Sair (`LogOut`):** Mostra o seu nome, ID e cargo. Clique no ícone de porta vermelha para terminar sessão ou trocar de utilizador.

## 2.2 Aviso Automático de Rede 3G / Modo Offline (Para Estrada)
- Quando tem internet normal, **não aparece nenhum aviso** (ecrã limpo).
- Se o sinal 3G/4G cair na estrada (ex.: EN100 ou EN230), surge automaticamente uma barra âmbar no topo: **"Sem ligação à internet (3G/4G) — as suas alterações estão a ser guardadas localmente"**.
- Pode continuar a trabalhar normalmente; assim que a rede regressar, surge durante 5 segundos uma barra verde confirmando que a sincronização cloud voltou a estar ativa.

## 2.3 Barra da Bancada Operacional (Os 6 Pólos + Ações Globais)
Logo abaixo do cabeçalho encontra:
- **Linha Superior Direita (3 Botões Globais):**
  - **`Exportar PDF` (com seta ▼):**
    - Clicar no botão principal abre a **Central de Exportação de Documentos PDF** (10 tipos de documentos oficiais configuráveis).
    - Clicar na seta **▼** permite **Download Imediato** do módulo atual ou abrir a **Central de Documentos**.
  - **`Banco Cloud`:** Abre a janela de **Auditoria de Persistência Firestore**, onde pode verificar quantos registos estão salvos na nuvem e testar a ligação.
  - **`Sincronizar`:** Atualiza imediatamente todos os dados do ecrã a partir da base de dados.
- **Nível 1 — Os 6 Pólos:** `Comercial & Fiscal` · `Operações & Tráfego` · `Frota & CMMS` · `Armazém & WMS` · `RH & Motoristas` · `Governação & Decisão`.
- **Nível 2 — Os Módulos do Pólo Escolhido:** Ao clicar num Pólo, aparecem logo abaixo os seus módulos correspondentes (no Pólo de Armazém aparecem diretamente as suas 6 áreas principais).

## 2.4 Bandeja de Tarefas do Meu Turno & Modo Terreno (1 Clique)
Logo abaixo dos 6 Pólos existe a **Bandeja de Tarefas do Meu Turno (`ShiftActionCenter`)**:
- **Para perfis de terreno (`Motorista`, `Chefe de Oficina` e `Fiel de Armazém`):** Aparece automaticamente um painel **Modo Terreno** com 3 ou 4 botões grandes otimizados para o polegar no telemóvel:
  - *Motorista:* **Minhas Viagens & POD**, **Checklist Pré-Viagem**, **Rádio / Reportar Avaria**.
  - *Chefe de Oficina:* **Ordens de Trabalho**, **Requisitar Peças**, **Viaturas VOR / Frota**, **Checklists & Pneus**.
  - *Fiel de Armazém:* **Dar Entrada (Compras)**, **Saída para OT CMMS**, **Stock & Rupturas**, **Inventário Físico**.
- **Para todos os perfis:** A barra compacta conta automaticamente as pendências críticas do turno (cargas pagas sem despacho, camiões sem checklist, motoristas no limite de 9h, OTs abertas, faturas em contingência, sinistros abertos):
  - Clique em **`Expandir`** para ver os cartões inline ou **`Abrir Pop-up`** para gerir tudo numa janela dedicada com filtro *Todas* / *Alta Prioridade*.
  - Em cada alerta existem **2 botões**: o botão principal (que leva direto ao módulo para resolver) e o botão azul **`Notificar` / `Encaminhar`**, que envia aquele alerta como mensagem urgente para um colega específico ou para um canal de departamento!

## 2.5 Configuração da Empresa & Arranque "Dia 1" (Obrigatório ao Comprar o Sistema)
Para personalizar o ERP com os dados reais da sua transportadora:
1. Entre como **Diretor Geral (`NX-001`)**.
2. Clique no botão **`Empresa`** no topo direito (ou em *Governação & Decisão › Core / Direção › botão Empresa & Dia 1*).
3. **Aba 1 — Identidade, Logotipo & Dados Fiscais AGT:**
   - Clique em **Carregar Logo** para subir o logótipo da sua empresa (PNG, JPG ou SVG até 200 KB).
   - Preencha **Razão Social**, **Nome Comercial**, **NIF Coletivo Angolano**, **Morada**, **Cidade**, **Província**, **Telefone**, **E-mail**, **Banco Principal**, **IBAN Angolano (AO06...)** e **Prefixo da Série AGT**.
   - Escreva um breve **Motivo da Alteração** (para o Audit Log) e clique em **Guardar Identidade da Empresa**.
   - **Resultado imediato:** O nome, logótipo, NIF e IBAN passam a aparecer no cabeçalho, no menu lateral, em todos os PDFs exportados, nas faturas AGT e no ficheiro XML SAF-T AO!
4. **Aba 2 — Arranque Dia 1 (Base Limpa) & Demo:**
   - Quando estiver pronto para deixar os dados de demonstração e operar a sério, marque se deseja limpar também viaturas/motoristas fictícios e o catálogo de demonstração do armazém.
   - Escreva a palavra **`LIMPAR`** no campo de confirmação, indique o motivo e clique em **Iniciar Base Limpa (Modo Produção)**. A sua empresa, o seu utilizador e o Audit Log ficam intactos; os dados fictícios desaparecem.
   - Se precisar novamente dos dados de exemplo para formação ou demonstração, clique em **Restaurar Demo** › **Confirmar Reposição**.

---

# CAPÍTULO 3 — PÓLO 1: COMERCIAL & FACTURAÇÃO FISCAL AGT

Este pólo trata do dinheiro que entra na empresa: pedidos dos clientes, cálculo de fretes, contratos de rotas, emissão de Pró-formas, Faturas certificadas AGT, cobranças e liquidez real.

## 3.1 Módulo: Portal do Cliente
**Para que serve:** Permite receber pedidos diretos de transporte dos clientes e acompanhar o estado de cada carga.
- **Aba 1 — Rastreio & Envios Activos:** Introduza o código de envio (ex.: `NX-...`) e clique em **`Rastrear Envio`** para ver a rota, motorista, viatura, progresso da viagem e abrir o botão de **Documentos de Transporte / POD** (`TransportDocumentsModal`).
- **Aba 2 — Submissão de Novos Pedidos:** Formulário guiado para o cliente/comercial submeter origem, destino, tipo de carga (`Geral`, `Refrigerada`, `Perigosa ADR`, `Expresso`), peso em toneladas e observações. O pedido entra automaticamente no Comercial.
- **Aba 3 — Facturas Emitidas & Histórico:** Lista de faturas e documentos do cliente com estado de pagamento e acesso rápido aos comprovativos.

## 3.2 Módulo: Comercial & Cotações
**Para que serve:** Calcular preços de frete sem prejuízo, gerir rotas contratuais por cliente, cadastrar clientes e acompanhar pedidos de compra.
Possui **5 Abas**:

1. **Aba `Simulador de Fretes`:**
   - Escolha o cliente, se pretende usar **Rota Contratual** (preenche tudo automaticamente) ou rota livre, origem, destino, distância (km), peso (toneladas) e tipo de carga (`Geral`, `Refrigerada`, `Perigosa`, `Expresso`).
   - Escolha modalidade de contentor: **`UNICO`** (1 contentor/carga) ou **`DUPLO_20_PES`** (2 contentores de 20 pés, aplicando a regra contratual de sobretaxa do 2.º contentor).
   - Pode aplicar **desconto comercial** ou ajustar o valor final do frete (qualquer alteração manual fica registada no Audit Log).
   - **Execução por Subcontratado:** Ative o botão de **Subcontratado** se o frete for feito por um transportador parceiro; informe o parceiro e o custo contratado para calcular automaticamente a margem líquida de intermediação e criar o pagamento **Back-to-Back** (que só liberta pagamento ao parceiro quando o cliente pagar!).
   - O motor mostra em tempo real: *Subtotal*, *Custo Motorista*, *Depreciação Frota*, *Lucro Líquido Estimado* e *Margem %*.
   - **Botões finais:** Confirmar Ordem de Transporte / Emitir Pró-forma AGT (que envia diretamente para o módulo *Proformas & Facturação AGT* e, quando paga/aprovada, para *Rotas & Planeamento*).

2. **Aba `Matriz de Tarifas & Mercado`:**
   - **Totalmente editável** para acompanhar a volatilidade do mercado angolano (subida do gasóleo, peças, portagens).
   - Permite editar: *Tarifa Base (Kz/km)*, *Sobretaxa Combustível (Kz/km)*, *Preço Ref. Gasóleo (Kz/L)*, *Sobretaxa Peso >10t (Kz/t)*, *Portagens/Taxas (Kz/km)*, *Custo Motorista (Kz/km)*, *Depreciação Frota (Kz/km)*, *Margem Alvo (%)* e os 4 *Multiplicadores de Carga* (Geral, Refrigerada, Perigosa, Expresso).
   - **Auditoria obrigatória:** Ao guardar, informe o motivo — cada valor antigo → novo é gravado no **Audit Log** e sincronizado no Firestore para toda a empresa.

3. **Aba `Rotas Contratuais`:**
   - Tabela de rotas pré-acordadas por cliente (ex.: *Sonangol: Porto de Luanda → Lobito*, *Catoca: Luanda → Saurimo*, *Nova Cimangola: Cacuaco → Huambo*, *Refriango: Kikuxi → Lubango*, *Pumangol: Boavista → Malanje*).
   - Clique em **`Nova Rota Contratual`** para criar ou no ícone de **Editar** em qualquer rota para atualizar frete acordado, prémio do motorista, 2.º contentor de 20' ou consumo esperado (L/100km). Todas as edições são auditadas.

4. **Aba `Clientes` (`ClientesManager`):**
   - Filtros por estado (`Todos`, `Ativo`, `Bloqueado`, `Inativo`).
   - Botão **`Registar Novo Cliente`**: Cadastra NIF, Razão Social, Província, Limite de Crédito, Regime de IVA e Contactos.
   - Ao abrir a ficha de um cliente, tem **3 sub-abas**:
     - *Extrato* (histórico de faturas e recebimentos + **Exportar Extrato PDF**).
     - *Dívida* (valores vencidos e aging).
     - *Planos de Pagamento* (criar acordos de pagamento em prestações para recuperar dívidas em atraso).
   - Permite **Editar** ou **Bloquear** clientes devedores (com registo no Audit Log).

5. **Aba `Compras` (`CommercialProcurementPanel`):**
   - Recebe e gere os pedidos de compra vindos do Armazém/Oficina para cotação comercial, aprovação e acompanhamento até à entrega no armazém.

## 3.3 Módulo: Proformas & Facturação Fiscal AGT
**Para que serve:** É o coração financeiro e fiscal do NEXXUS, desenhado conforme o **Decreto Presidencial 71/25** e **Decreto Executivo 683/25** de Angola (IVA 14%, Retenção na Fonte 6,5%, Hash RSA encadeado, QR Code AGT e SAF-T AO).
No topo pode alternar a moeda de visualização entre **`AOA (Kz)`** e **`EUR (€)`** (câmbio BNA).

Possui **13 Abas Especializadas** (cada uma com função clara):
1. **`Pró-formas`:** Lista as faturas pró-forma geradas a partir do Comercial. Permite **Pré-visualizar**, **Baixar PDF Oficial da Pró-forma**, **Enviar por E-mail** (`SendProformaEmailModal`), **Editar valores** (auditado) ou **Converter em Factura Certificada AGT (FT/FR)**.
2. **`Visão Geral`:** Painel rápido com total faturado, total recebido, saldo por cobrar, IVA liquidado e retenções na fonte.
3. **`Emissor Certificado`:** Permite emitir manualmente documentos fiscais oficiais angolanos: **FT** (Factura), **FR** (Factura-Recibo), **NC** (Nota de Crédito), **ND** (Nota de Débito) e **PP** (Pró-forma), calculando automaticamente IVA 14%, Retenção 6,5% (quando aplicável), assinatura Hash e QR Code AGT.
4. **`IVA de Caixa`:** Mapa de apuramento do IVA efetivamente recebido vs faturado para declaração mensal à AGT.
5. **`Tesouraria 7D–90D`:** Previsão de fluxo de caixa com seletor de horizonte (`7d`, `30d`, `60d`, `90d`) cruzando recebimentos previstos de clientes com contas a pagar de fornecedores, salários e subcontratados.
6. **`Liquidação Real` (`RealLiquidationPanel`):** Cruzamento cirúrgico **por viatura e por viagem** entre Frete Faturado vs Combustível + Despesas de Circulação + Manutenção CMMS + Prémio Motorista. Filtre por *Todas*, *Com Lucro* ou *Com Prejuízo*, clique em **`Recalcular`** ou exporte o **PDF da Liquidação Real**.
7. **`DRE de Fretes`:** Demonstração de Resultados por operação/período (Receita Bruta, Impostos, Custos Diretos, Margem Operacional e Lucro Líquido).
8. **`Custos CMMS`:** Consolidação de todos os custos de oficina (peças saídas do armazém + mão-de-obra técnica) imputados a cada camião.
9. **`Subcontratados (Back-to-Back)`:** Lista todas as viagens subcontratadas filtráveis por estado (`Todos`, `Aguardando Cliente`, `Liberado`, `Pago`). Só permite clicar em **`Libertar Pagamento`** e **`Confirmar Transferência`** quando o cliente final liquidar a fatura correspondente (proteção de caixa). Também permite cadastrar novos parceiros (**`Guardar Parceiro`**).
10. **`Contas a Pagar`:** Faturas de fornecedores de peças (lançadas automaticamente pelas Entradas do Armazém) e oficina. Suporta **pagamentos parciais** (**`Registar Amortização`**) ou novas obrigações (**`Registar Obrigação`**).
11. **`Contingência Offline (48h)`:** Se emitir faturas sem internet, elas entram na fila de contingência e podem ser transmitidas em lote à AGT aqui dentro do prazo legal de 48 horas.
12. **`SAF-T (AO)`:** Validação fiscal e botão **`Descarregar Ficheiro XML SAF-T (AO)`** (formato oficial `AO_1.01_01` com os dados da sua empresa configurada no Dia 1).
13. **`Pré-visualização / Documentos`:** Visualização oficial da fatura com QR Code AGT, **Download PDF da Factura** e **Carta de Retenção na Fonte PDF** (para entregar aos clientes grandes contribuintes).

---

# CAPÍTULO 4 — PÓLO 2: OPERAÇÕES & DESPACHO

Este pólo gere os camiões na estrada em tempo real: planeamento de despacho, app do motorista, mapa GPS de Angola e ocorrências rodoviárias.

## 4.1 Módulo: Rotas & Planeamento
**Para que serve:** Atribuir o camião certo e o motorista certo a cada carga aprovada, emitir os documentos de viagem e controlar o dinheiro de estrada (fundo de maneio).
Possui **2 Abas**:

1. **Aba `Despacho de Cargas`:**
   - À esquerda: Lista de ordens de transporte aguardando despacho e em curso.
   - À direita (Painel de Frota em Tempo Real): Alternador rápido entre viaturas **`Disponíveis`**, **`Em Rota (Serviço)`** e **`Indisponíveis (VOR)`**.
   - **Como despachar uma carga:** Selecione a carga, escolha uma viatura disponível (com Checklist aprovado) e um motorista disponível (dentro do limite legal de condução), e confirme o despacho.
   - **Botões em cada Viagem Despachada:**
     - **`Documentos de Transporte` (`TransportDocumentsModal`):** Emite, imprime e baixa em **PDF** a **Guia de Transporte / Manifesto CMR**, **Folha de Rota** e **Comprovativo POD**.
     - **`Adiantamento de Viagem` (`CashAdvanceModal`):** Aloca fundo de maneio ao motorista (em Kz) para portagens, alimentação e imprevistos, regista gastos comprovados e calcula automaticamente o **Saldo a Devolver ou a Reembolsar**.
     - **`Editar Viagem`:** Permite corrigir rota, motorista, viatura ou valor (registado no Audit Log).
2. **Aba `Resumo por Motorista`:**
   - Mostra todas as viagens, quilómetros, prémios acumulados e adiantamentos de cada motorista selecionado, com botão de **Download PDF do Resumo do Motorista**.

## 4.2 Módulo: App do Motorista (Mobile)
**Para que serve:** Ecrã limpo e adaptado para o telemóvel do condutor na estrada.
- Mostra a **Viagem Atual** (origem, destino, cliente, carga, matrícula do camião e distância).
- **Botão Grande de Progresso (`Avançar para: ...`):** Com 1 toque o motorista avança os estados da viagem: *Carregamento* → *Em Trânsito* → *Chegada ao Destino* → *Entregue (com POD Digital)*.
- **Botão `Adiantamento / Despesas`:** Abre o modal de fundo de maneio para registar despesas na estrada (portagens, alimentação, pequenas avarias).
- **Botão `Documentos da Carga`:** Abre a Guia de Transporte e Manifesto no telemóvel para mostrar em fiscalizações rodoviárias e aduaneiras.
- **Reporte Rápido de Ocorrência:** Permite alertar imediatamente a base em caso de `Avaria Mecânica`, `Excesso de Velocidade`, `Fadiga`, ou `Desvio de Rota`.

## 4.3 Módulo: GPS & Telemetria Ao Vivo (Angola)
**Para que serve:** Monitorizar toda a frota em mapa interativo nos corredores rodoviários reais de Angola.
- **Corredores Mapeados:**
  - **EN100 (Corredor Litoral & Sul):** Porto de Luanda → Cabo Ledo → Porto Amboim → Sumbe → Porto do Lobito → Benguela → Huambo → Lubango.
  - **EN230 (Corredor Leste / Diamantífero):** Base Viana → Catete → Dondo → Ndalatando → Cacuso → Malanje → Xá-Muteba → Saurimo.
- **Modos de Mapa:** Pode alternar entre **Google Maps Real** (Estrada/Satélite) e **Mapa Tático Vetorial SVG** (funciona instantaneamente mesmo em ligações 3G fracas).
- **Lista Lateral de Viaturas:** Clique em qualquer camião para centrar o mapa nele e ver os sensores **CAN-Bus ao vivo**: Velocidade (km/h), Nível de Combustível (L e %), Estado de Ignição, Coordenadas WGS84 (`S / E`), Próxima Paragem e Alertas de Velocidade/Fadiga.
- **Botão Simular / Atualizar Telemetria:** Move os veículos ao longo dos corredores EN100/EN230 para testes e demonstrações.

## 4.4 Módulo: Ocorrências & Incidentes
**Para que serve:** Registar e resolver avarias em estrada, sinistros, multas, desvios ou problemas de carga.
- **Botão `Registar Ocorrência`:** Escolha viatura, motorista, tipo de incidente, severidade (`Baixa`, `Média`, `Alta`, `Crítica`) e descrição.
- Incidentes críticos podem ficar em estado **`AGUARDANDO_DIRETOR`** para ratificação na Consola de Alçadas (`Core`), ou gerar diretamente uma **Ordem de Trabalho no CMMS** para enviar socorro mecânico.

---

# CAPÍTULO 5 — PÓLO 3: FROTA, OFICINA & CMMS

Este pólo garante que os camiões estão legais, seguros, mecânicos em dia e sem fugas de gasóleo ou desperdício de pneus.

## 5.1 Módulo: Gestão de Frota & Activos
**Para que serve:** Ficha cadastral completa de todos os cavalos mecânicos, rígidos e semirreboques.
- **Cadastro & Edição Auditada:** Clique em **Nova Viatura** ou no ícone de **Editar** em qualquer camião para alterar matrícula, marca/modelo, ano, odómetro atual, capacidade do tanque, tipo de aquisição (`Própria`, `ALD`, `Financiamento`), valor mensal de leasing/seguro e datas de validade de **Inspeção Técnica** e **Seguro Automóvel**.
- **Alertas Automáticos:** Destaca a vermelho ou âmbar viaturas com inspeção ou seguro perto de caducar, ou imobilizadas em oficina (**VOR**).

## 5.2 Módulo: CMMS — Manutenção de Pesados (Oficina)
**Para que serve:** Controlar todas as reparações preventivas e corretivas da frota pesada.
Possui **2 Abas**:
1. **Aba `Ordens de Trabalho (OTs)`:**
   - Filtros rápidos: `Todas`, `VOR (Imobilizados)`, `Em Execução`, `Concluídas`.
   - **Abrir Nova OT:** Escolha a viatura, tipo (`Preventiva`, `Corretiva`, `Emergência`, `Preditiva`, `Inspeção Tacógrafo`), prioridade (`Baixa`, `Média`, `Alta`, `Veículo Imobilizado VOR`), especialidade mecânica (*Pneumática/Travões*, *Motor/Injeção*, *AdBlue/SCR*, *Transmissão*, *Suspensão/5.ª Roda*, *Elétrica 24V/Tacógrafo*), mecânico responsável e orçamento estimado.
   - **Regra Automática de Alçada (> 200.000 Kz):** Se uma OT ultrapassar **200.000 Kz**, o sistema exige aprovação do Diretor Geral na Consola de Alçadas (`Core`) antes de autorizar o gasto.
   - **Integração com o Armazém:** Todas as peças debitadas no Armazém para esta OT somam-se automaticamente ao **Custo Real** da OT!
   - **Editar OT (Auditado):** Pode atualizar descrição, custo estimado, horas de mão-de-obra, técnico e estado, com registo automático no Audit Log.
   - **Imprimir / Baixar PDF da OT:** Gera a Ordem de Trabalho oficial assinável pela oficina.
2. **Aba `Histórico por Viatura`:**
   - Escolha uma matrícula para ver toda a ficha médica mecânica do camião (todas as OTs, peças trocadas e custo acumulado) com botão de **Download PDF do Histórico da Viatura**.

## 5.3 Módulo: Checklist Pré-Viagem 360°
**Para que serve:** Inspeção obrigatória de segurança antes de o camião sair do pátio.
- Verifica ponto a ponto: travões e pressão pneumática, iluminação/faróis, pneus e porcas, níveis de óleo/água, documentação de bordo e kit de emergência.
- **Aprovado:** Liberta a viatura no *Planeamento* para despacho.
- **Reprovado:** Bloqueia imediatamente a viatura como insegura (se a regra VOR rigorosa estiver ativa) e alerta a Oficina CMMS.

## 5.4 Módulo: Combustível & Despesas de Circulação
**Para que serve:** Controlar cada litro de gasóleo abastecido, travar furtos/drenos de combustível e registar todas as despesas de estrada.
Possui **4 Abas**:
1. **`1. Abastecimentos Frota`:** Registo de abastecimentos (viatura, data, litros, preço/litro em Kz, posto, odómetro) com cálculo automático de consumo médio (`L/100km` e `Km/L`).
2. **`2. Despesas de Circulação`:** Registo unificado das **8 categorias** de estrada (`Combustível`, `Portagens`, `Avarias em Estrada`, `Gasosas`, `Multas Rodoviárias`, `Alimentação & Estadia`, `Aduana & Báscula`, `Outros Custos`) com suporte a leitura de talão/OCR e exportação do **Mapa de Despesas de Circulação em PDF**.
3. **`3. Anti-Furto de Gasóleo`:** Compara o nível do sensor do depósito (CAN-Bus) com a quilometragem rodada; dispara alarme vermelho sempre que houver uma queda brusca superior ao limite configurado (ex.: > 35 litros sem movimento).
4. **`4. Conciliação Tripla Frota`:** Cruza **Fatura do Posto** ↔ **Sensor do Depósito** ↔ **Odómetro/Rota** para detetar desvios de abastecimento.

## 5.5 Módulo: Gestão de Pneus RFID
**Para que serve:** Pneus representam um dos maiores custos de uma transportadora. Este módulo controla o ciclo de vida de cada pneu por número de série/RFID, marca, posição no eixo (direção, tração, reboque), profundidade do sulco (mm), pressão (PSI), quilómetros rodados, rotação entre eixos e envio para recauchutagem.

---

# CAPÍTULO 6 — PÓLO 4: ARMAZÉM CENTRAL & WMS

O Armazém foi desenhado de forma **linear e limpa em 6 Abas Principais**, 100% integradas à Oficina CMMS e à DRE financeira (e inclui um botão opcional de *WMS Avançado* para operações multi-armazém no futuro).

## 6.1 As 6 Abas Principais (Operação Diária)
1. **Aba `1. Catálogo & Stock OEM` (Aba Inicial):**
   - Mostra todos os artigos/peças pesadas (SKU, referência OEM Volvo/Scania/Mercedes/Knorr, modelos compatíveis, localização física corredor-prateleira-gaveta, stock atual, stock reservado, stock disponível, PMP e valor total em Kz).
   - **Alertas visuais automáticos:** `DISPONÍVEL` (verde), `STOCK BAIXO` (âmbar), `RUPTURA` (vermelho) e `EXCESSO`.
   - **Botão `Novo Artigo` (`Gravar Artigo no Armazém`):** Cadastra novas peças com sincronização imediata no Firestore.
   - **Botão `Editar` (em cada artigo):** Permite corrigir SKU, designação, localização, stock mínimo/máximo, PMP ou fornecedor preferencial — **cada alteração é gravada no Audit Log Anti-Fraude** (botão `Guardar Artigo & Registar Auditoria`).
   - **Botão `Eliminar`:** Remove artigos obsoletos com registo de severidade `CRITICAL` no Audit Log.

2. **Aba `2. Entradas & Compras`:**
   - Selecione o artigo, fornecedor credenciado, número da fatura de compra, quantidade recebida e preço unitário (Kz).
   - Clique em **`Confirmar Entrada de Stock`**.
   - **O que o sistema faz automaticamente em 1 clique:**
     1. Soma a quantidade ao stock atual;
     2. Recalcula automaticamente o **Preço Médio Ponderado (PMP)**;
     3. Gera o documento de entrada (`ENT-2026-...`);
     4. Cria automaticamente a obrigação em **Contas a Pagar a Fornecedores** no Financeiro AGT com a data de vencimento do fornecedor;
     5. Sincroniza o novo stock e o movimento na nuvem Firestore.

3. **Aba `3. Saídas & Requisições CMMS`:**
   - Selecione a peça, quantidade e o destino: **`OT do CMMS`** (escolha a Ordem de Trabalho aberta), **`Frota Direta`** (matrícula) ou **`Oficina Geral`**.
   - Clique em **`Confirmar Saída & Debitar no CMMS`**.
   - **O que o sistema faz automaticamente em 1 clique:**
     1. Verifica se existe stock disponível suficiente;
     2. Deduz a peça do stock ao custo PMP real;
     3. Anexa automaticamente a peça e o seu valor dentro da **OT do CMMS**, atualizando o custo real da reparação;
     4. Lança o custo no **Centro de Custos da Viatura** e na **DRE**.

4. **Aba `4. Financeiro, Custos & DRE`:**
   - Mostra o valor total imobilizado em armazém (Kz), total gasto em compras no mês, total consumido por cada viatura/centro de custos e indicadores de rotação de stock.

5. **Aba `5. Inventário & Auditoria`:**
   - Para contagens físicas periódicas: selecione a peça, introduza a **Contagem Física Real**, escreva o **Motivo do Desvio** e clique em **`Gravar Ajuste no Armazém`**.
   - O sistema calcula a diferença (positiva ou negativa), ajusta o stock, apura o impacto financeiro em Kz e regista um evento **`CRITICAL`** imutável no **Audit Log Anti-Fraude** (impedindo desvios silenciosos de peças!).

6. **Aba `6. Fornecedores Credenciados`:**
   - Lista e cadastro de fornecedores OEM de peças em Angola (AutoSueco, Somil, Angolauto, Cimertex, Lubrificantes, etc.) com NIF, contactos, prazo de pagamento (Pronto, 30 dias, 45 dias) e avaliação. Botão **`Salvar Fornecedor`**.

## 6.2 Modo Opcional: `WMS Avançado (Multi-Armazém)`
No canto superior direito da barra de abas do Armazém existe o botão colapsável **`WMS Avançado (Multi-Armazém)`**. Por defeito fica desligado para manter o ecrã simples no dia-a-dia. Quando ativado, disponibiliza 4 módulos avançados opcionais: *Fundação Multicategoria*, *Receção Cega / Putaway & FEFO*, *Picking / Ondas VOR & Expedição* e *KPIs / Terminal Móvel & Exportação CSV*.

---

# CAPÍTULO 7 — PÓLO 5: RECURSOS HUMANOS, MOTORISTAS & VIDEOTELEMETRIA

Este pólo dá ao **Diretor de RH** e à equipa administrativa domínio completo sobre pessoas, legislação laboral angolana (**LGT Lei n.º 12/23**), salários, bancos e segurança na condução.

## 7.1 Módulo: RH, Motoristas & Salários (9 Abas Completas)

### Aba 1 — `Gabinete do Diretor de RH` (Visão Estratégica)
Reúne tudo o que um Diretor de RH precisa para gerir a organização em **4 Sub-abas**:
1. **Panorama Executivo:** KPIs de efetivo ativo, massa salarial base, subsídios, encargos patronais **INSS 8%**, custo mensal total de RH, distribuição de efetivo e custo por departamento, vagas abertas, média de desempenho e alertas de certificações a expirar.
2. **Recrutamento & Vagas:** Criar, editar e gerir vagas abertas por departamento, tipo de contrato (`Indeterminado`, `Termo Certo`, `Estágio`), faixa salarial, n.º de candidatos e estado (`Aberta`, `Em Triagem`, `Entrevistas`, `Fechada`).
3. **Avaliações de Desempenho:** Avaliar colaboradores por período em 3 pilares (*Pontualidade*, *Produtividade*, *Segurança/Compliance*), calcular nota global automática, registar pontos fortes, plano de melhoria e recomendação (`Promover`, `Prémio`, `Manter`, `Plano de Melhoria`).
4. **Formações & Certificações:** Controlar validade e custos de formações obrigatórias (**CAM**, **ADR Mercadorias Perigosas**, **HST**, **CMMS**) com alertas automáticos de expiração.
*(Todas as criações e edições no Gabinete do Diretor de RH sincronizam no Firestore e ficam registadas no Audit Log.)*

### Aba 2 — `Registo de Colaboradores & Acessos (RBAC)`
- **Admitir Colaborador:** Clique em **`+ Credenciar Técnico de RH`** ou **`+ Registar Outro Colaborador`**. Preencha dados pessoais, departamento, cargo, salário base, subsídios de alimentação/transporte, IBAN, tipo de acesso ao sistema (`Sem Acesso / Apenas Registo RH`, `Acesso Parcial`, `Acesso Pleno`) e PIN inicial (`123456`, com troca obrigatória no 1.º login).
- **Filtros rápidos:** `Todos`, `Com Acesso ao Sistema`, `Apenas Registo RH`.
- **Editar Ficha do Colaborador (Auditado):** Permite alterar salário base, subsídios, IBAN, cargo, departamento, estado ou redefinir palavra-passe (**`Gravar & Restaurar Código`** / **`Guardar Ficha & Auditar`**). Qualquer alteração de salário ou IBAN gera alerta **`CRITICAL`** no Audit Log Anti-Fraude!
- **Botões de Gestão Inicial:** `Repor Modo Fundador (1 Pessoa)` e `Carregar Preset Demo`.

### Aba 3 — `Motoristas & Compliance`
- Controlo de cartas de condução pesadas, certificados **CAM**, cartões de tacógrafo, horas de condução diária (limite legal 9h / aviso às 8,5h) e descanso obrigatório (11h — Regulamento CE 561).

### Aba 4 — `Assiduidade & Ponto`
- Registo diário de presenças, atrasos, faltas justificadas/injustificadas e turnos. Clique em **`Registar Ponto & Assiduidade`** para lançar o dia de trabalho.

### Aba 5 — `Horas Extras`
- Lançamento e cálculo automático de horas extraordinárias diurnas, noturnas e de feriado/descanso conforme a Lei Geral do Trabalho de Angola (Lei 12/23).

### Aba 6 — `Folha Salarial & IRT (Lei 12/23)`
- Calcula automaticamente o processamento salarial mensal de cada colaborador:
  - **Proventos:** Salário Base + Subsídio de Alimentação + Subsídio de Transporte + Prémios de Rota / Diárias TIR + Horas Extras.
  - **Descontos Legais Angola:** **INSS Trabalhador (3%)** + **IRT** calculado automaticamente segundo a tabela oficial de escalões de Angola + adiantamentos/faltas.
  - **Encargo Patronal:** **INSS Empresa (8%)** exibido para gestão financeira.
- **Edição de Valores:** Permite ajustar prémios, descontos ou salários antes de fechar a folha (tudo auditado).
- **Documentos e Ficheiros Bancários Gerados com 1 Clique:**
  - **`Recibo de Vencimento (PDF)`:** Recibo individual oficial pronto a imprimir ou enviar ao trabalhador.
  - **`Carta de Ordem Bancária (PDF)`:** Carta oficial dirigida ao banco com a relação de transferências salariais.
  - **Ficheiros de Pagamento em Lote (Multibanco / Corporate Banking Angola):**
    - Botão **BAI (`.ps2`)** — gera ficheiro `Ficheiro_BAI_Salarios_AAAA-MM-DD.ps2` pronto a carregar no BAI Directo Empresas.
    - Botão **BFA (`.txt`)** — gera ficheiro `Ficheiro_BFA_Salarios_AAAA-MM-DD.txt` pronto para o BFA Net Empresas.
    - Botão **BIC (`.csv`)** — gera ficheiro `Ficheiro_BIC_Salarios_AAAA-MM-DD.csv` pronto para o Banco BIC.

### Aba 7 — `Gestão de Férias`
- Planeamento de férias anuais conforme a LGT 12/23 (22 dias úteis, subsídio de férias), aprovação de períodos e botão para imprimir/baixar a **Guia de Férias Oficial (PDF)**.

### Aba 8 — `Dossiê & Medicina no Trabalho`
- Registo de exames médicos ocupacionais (**HST** — admissão, periódicos, aptidão e datas de validade) e processos/sanções disciplinares conforme a Lei 12/23.
- Permite abrir e exportar em **PDF** a **Ficha Individual do Colaborador** e o **Dossiê Completo de RH**.

### Aba 9 — `Simulador LGT Angola`
- Calculadora jurídica rápida para simular custos de rescisão (`Justa Causa`, `Demissão`, `Abandono`), indemnizações por antiguidade e acerto proporcional de férias/subsídios segundo a Lei 12/23.

## 7.2 Módulo: Videotelemetria & Risco
**Para que serve:** Monitorizar eventos de segurança rodoviária (fadiga ao volante, distração, travagens bruscas, excesso de velocidade em curva) e classificar o índice de segurança de cada motorista para ações preventivas e de formação.

---

# CAPÍTULO 8 — PÓLO 6: GOVERNAÇÃO, INTELIGÊNCIA & AUDITORIA ANTI-FRAUDE

Este é o centro de comando do Proprietário / Diretor Geral.

## 8.1 Módulo: Dashboard Executivo & Auditoria Anti-Fraude
Possui **2 Abas Principais**:
1. **Aba `Visão Executiva & KPIs`:**
   - Resumo imediato da empresa: Receita Faturada, Lucro Líquido, Frota Ativa vs Oficina (VOR), Cargas em Trânsito, Alertas Críticos e Atalhos rápidos para os módulos mais importantes.
2. **Aba `Auditoria Anti-Fraude (Audit Log)`:**
   - **Porquê existe:** Como o sistema permite total flexibilidade para editar preços, descontos, rotas, salários, IBAN, peças e OTs, esta aba protege a empresa contra erros ou má-fé.
   - **O que mostra em cada linha:** Data/Hora exata, **Quem alterou** (Nome, ID e Cargo), **Módulo** (`COMERCIAL`, `TARIFAS`, `PROFORMA_AGT`, `RH`, `FOLHA_SALARIAL`, `CMMS`, `ARMAZEM_WMS`, `FROTA`, `GOVERNANCA`), **Nível de Risco** (`NORMAL`, `SENSITIVE`, `CRITICAL`), **O que mudou** (`Valor Anterior → Novo Valor`) e o **Motivo** indicado.
   - **Filtros & Exportação:** Pesquise por nome, filtre por Módulo ou Severidade (`CRITICAL` destaca alterações de salários, IBAN, descontos, ajustes de inventário e eliminações) e clique em **`Exportar CSV`** para abrir no Excel ou entregar a auditores externos.
   - **Segurança Máxima:** A nível do servidor Firestore, os registos de `auditLogs` são **estritamente imutáveis** — ninguém consegue editar nem apagar uma linha do histórico.

## 8.2 Módulo: Custo por Km (CPK Real) & Relatórios Executivos & BI
Possui **4 Abas**:
1. **`CPK Real`:** Mostra o custo exato por quilómetro da sua frota discriminado em Combustível, Oficina/Peças, Pneus e Motoristas, comparado com a receita média por km.
2. **`Combustível`:** Ranking de consumo por camião e desvios de eficiência.
3. **`Salários`:** Evolução da massa salarial e encargos LGT/INSS.
4. **`Histórico`:** Arquivo de relatórios gerenciais guardados para comparação mês a mês.
- Inclui botão para **Imprimir / Baixar PDF do Relatório Executivo Oficial**.

## 8.3 Módulo: Consola de Alçadas & Decisão Soberana (`Core / Direção`)
**Para que serve:** Centraliza as decisões que só a Direção pode aprovar:
1. **Orçamentos de Manutenção > 200.000 Kz:** Clique para aprovar e libertar a reparação na oficina.
2. **Incidentes Críticos (`AGUARDANDO_DIRETOR`):** Ratificar planos de resolução de sinistros ou avarias graves.
3. **Desbloqueio Excecional de Motoristas:** Caso um condutor tenha atingido o limite de 9h, só a Direção pode emitir desbloqueio excecional sob termo de responsabilidade.
- **Botões no topo:** **`Empresa & Dia 1`** (configuração da empresa e base limpa), **`Auditoria Banco de Dados`** (verificação Firestore) e **`Orquestrador de IA`**.

## 8.4 Módulo: Orquestrador Soberano de IA (`IA do Diretor`)
*(Exclusivo para Diretor Geral e Administrador)*
Possui **5 Abas**:
1. **`Terminal de Comando`:** Escreva ou fale comandos em português natural (ex.: *"Qual a viatura com maior custo este mês?"*, *"Ajusta a tarifa base para 1.950 Kz/km"*). Possui controlo de **Voz** (**`Testar Voz`**, velocidade **`Padrão (1.0x)`**), **`Limpar Conversa`** e **`Executar`**.
2. **`Diretrizes Vivas`:** Crie regras permanentes (**`Salvar e Ativar Diretriz`**) que podem ser ligadas ou desligadas com 1 clique.
3. **`Snapshot de Dados`:** Visualização consolidada de todas as tabelas correlacionadas do sistema (**`Atualizar Snapshot`**).
4. **`Registo de Ações IA`:** Histórico imutável de tudo o que o assistente executou.
5. **`Motor & Estado API`:** Estado de conectividade do motor de IA.

## 8.5 Vistas de Arquitetura (Menu Lateral › Torre de Controlo)
- **`Topologia do Sistema`:** Mapa visual interativo mostrando como os 15 módulos trocam dados entre si (clique em qualquer bloco para ver entradas/saídas e abrir o módulo).
- **`Roadmap Técnico`:** Documentação das fases técnicas e arquitetura do sistema.

---

# CAPÍTULO 9 — CATÁLOGO COMPLETO DE TODOS OS DOCUMENTOS GERADOS

O NEXXUS gera **mais de 20 documentos oficiais prontos a imprimir, assinar, enviar por e-mail ou submeter a bancos e à AGT**:

| # | Documento Gerado | Formato | Onde Clicar para Gerar | Finalidade Prática / Legal |
| :---: | :--- | :---: | :--- | :--- |
| 1 | **Manifesto de Carga & Ordens de Transporte** | PDF | Barra Superior › `Exportar PDF` › *Manifesto de Carga* | Controlo operacional de cargas despachadas e fretes. |
| 2 | **Guia de Transporte / CMR & POD Digital** | PDF | Planeamento ou App Motorista › `Documentos` | Documento obrigatório na estrada e prova de entrega assinada. |
| 3 | **Fatura Pró-forma Oficial** | PDF / E-mail | Proformas & AGT › Aba *Pró-formas* › `PDF` / `E-mail` | Orçamento formal com IBAN da empresa para aprovação/pagamento. |
| 4 | **Factura Certificada AGT (FT/FR/NC/ND)** | PDF | Proformas & AGT › *Emissor* / *Pré-visualização* | Documento fiscal oficial com Hash RSA e QR Code AGT. |
| 5 | **Carta de Retenção na Fonte (6,5%)** | PDF | Proformas & AGT › *Pré-visualização* › `Carta Retenção` | Comprovativo fiscal para clientes grandes contribuintes. |
| 6 | **Ficheiro Fiscal SAF-T (AO)** | **XML** | Proformas & AGT › Aba *SAF-T (AO)* › `Descarregar XML` | Submissão mensal obrigatória no portal da AGT Angola. |
| 7 | **Extrato Fiscal de Faturação** | PDF | Barra Superior › `Exportar PDF` › *Extrato Faturação* | Conferência contabilística e controlo de recebimentos. |
| 8 | **Extrato de Conta-Corrente do Cliente** | PDF | Comercial › Aba *Clientes* › Ficha › *Extrato* › `PDF` | Cobrança formal e reconciliação de dívida com clientes. |
| 9 | **Relatório de Liquidação Real por Viatura** | PDF | Proformas & AGT › Aba *Liquidação Real* › `PDF` | Apurar lucro ou prejuízo real de cada camião/viagem. |
| 10 | **Resumo Operacional do Motorista** | PDF | Planeamento › Aba *Resumo Motorista* › `PDF` | Conferência de viagens, km e prémios por condutor. |
| 11 | **Ordem de Trabalho Mecânica (OT CMMS)** | PDF | Frota & CMMS › *CMMS Oficina* › Abrir OT › `PDF` | Ficha de trabalho assinada pelo mecânico e chefe de oficina. |
| 12 | **Histórico Mecânico da Viatura** | PDF | Frota & CMMS › *CMMS Oficina* › Aba *Histórico* › `PDF` | Dossiê técnico completo do camião (auditoria/venda/seguro). |
| 13 | **Inventário Oficial de Frota** | PDF | Barra Superior › `Exportar PDF` › *Inventário Frota* | Censo oficial de viaturas, matrículas, seguros e inspeções. |
| 14 | **Mapa de Checklists Pré-Viagem** | PDF | Barra Superior › `Exportar PDF` › *Checklists Inspeção* | Prova de conformidade e segurança rodoviária (HSE). |
| 15 | **Boletim de Abastecimentos** | PDF | Barra Superior › `Exportar PDF` › *Boletim Combustível* | Auditoria de litros abastecidos e médias Km/L. |
| 16 | **Mapa de Despesas de Circulação** | PDF | Frota & CMMS › *Combustível* › Aba *Despesas* › `PDF` | Prestação de contas de portagens, aduana, multas e estrada. |
| 17 | **Livro de Ocorrências & Sinistros** | PDF | Barra Superior › `Exportar PDF` › *Registo Ocorrências* | Dossiê oficial para seguradoras e HSE. |
| 18 | **Recibo de Vencimento Individual (LGT)** | PDF | RH & Motoristas › Aba *Folha Salarial* › `Recibo PDF` | Comprovativo legal mensal de salário, IRT e INSS (3%). |
| 19 | **Carta de Ordem de Transferência Bancária** | PDF | RH & Motoristas › Aba *Folha Salarial* › `Carta Banco` | Ordem formal assinada pela gerência para pagamento salarial. |
| 20 | **Ficheiros Bancários Salariais (BAI/BFA/BIC)** | **`.ps2` / `.txt` / `.csv`** | RH & Motoristas › Aba *Folha Salarial* › `BAI` / `BFA` / `BIC` | Upload direto no portal bancário para pagar todos os salários de 1 vez. |
| 21 | **Guia de Férias Oficial (Lei 12/23)** | PDF | RH & Motoristas › Aba *Gestão de Férias* › `Guia PDF` | Autorização legal de gozo de férias assinada. |
| 22 | **Ficha Individual & Dossiê Completo de RH** | PDF | RH & Motoristas › Aba *Dossiê & Medicina* › `PDF` | Arquivo jurídico, médico (HST) e disciplinar do trabalhador. |
| 23 | **Relatório Executivo Gerencial & CPK** | PDF | Governação › *Relatórios & BI* ou `Exportar PDF` | Reunião de direção / sócios com CPK e margem líquida. |
| 24 | **Relatório de Auditoria Anti-Fraude** | **CSV (Excel)** | Dashboard Executivo › Aba *Auditoria* › `Exportar CSV` | Prova forense de todas as alterações críticas do sistema. |

---

# CAPÍTULO 10 — OS 5 GRANDES FLUXOS INTEGRADOS & ROTINA DIÁRIA

Tudo no NEXXUS está interligado para evitar trabalho duplicado. Veja como a informação viaja sozinha:

## Fluxo A — Do Pedido do Cliente ao Dinheiro no Banco
1. **Comercial (`Simulador`)** calcula o frete (ou seleciona uma *Rota Contratual*) e gera a **Pró-forma**.
2. **Proformas & AGT** envia a Pró-forma por PDF/E-mail ao cliente; quando aprovada, converte em **Factura Certificada FT/FR** com QR Code AGT.
3. Assim que aprovada/paga, a carga aparece automaticamente na **Bandeja do Turno** e em **Rotas & Planeamento**.
4. **Operações** despacha a carga com viatura (Checklist OK) + motorista + **Guia de Transporte** + **Adiantamento de Viagem**.
5. **Motorista** executa a viagem na **App do Motorista** (acompanhado no **GPS EN100/EN230**) e confirma a entrega (**POD**).
6. **Financeiro** vê o resultado exato na **Liquidação Real**, na **DRE**, e no fim do mês descarrega o **SAF-T AO (XML)** para a AGT.

## Fluxo B — Da Avaria na Estrada à Peça no Armazém e Custo na DRE
1. **Motorista** reporta avaria (App ou Rádio) → surge em **Ocorrências**.
2. **Chefe de Oficina** abre uma **OT no CMMS** (marca **VOR** se o camião não puder circular).
3. Se o orçamento for **> 200.000 Kz**, o **Diretor Geral** aprova na **Consola de Alçadas (`Core`)**.
4. **Fiel de Armazém** verifica stock:
   - Se tiver a peça → faz **Saída para OT CMMS** (debita stock, soma o custo na OT e imputa na DRE da viatura).
   - Se não tiver → faz **Entrada & Compra** quando a peça chegar (atualiza PMP e cria automaticamente a fatura em **Contas a Pagar**).
5. Oficina conclui a OT → camião volta a ficar **Disponível** no Planeamento!

## Fluxo C — Da Admissão ao Pagamento Salarial no Banco
1. **RH** cria a vaga no *Gabinete do Diretor de RH* e admite o colaborador em *Registo de Colaboradores & Acessos* (definindo se tem login ou apenas registo RH).
2. Ao longo do mês regista *Assiduidade*, *Horas Extras*, *Férias* e *Medicina no Trabalho*.
3. No fim do mês abre *Folha Salarial & IRT (Lei 12/23)*, confere os prémios de viagem e descontos automáticos (INSS 3% + IRT), gera os **Recibos PDF**, a **Carta Bancária PDF** e o ficheiro **BAI `.ps2` / BFA `.txt` / BIC `.csv`**.

## Fluxo D — Proteção Anti-Fraude em Tempo Real
Sempre que qualquer pessoa editar uma tarifa, aplicar desconto, alterar um frete, mudar um salário/IBAN, editar uma OT ou ajustar o inventário do armazém:
- O sistema guarda o **valor anterior → valor novo**, **quem fez**, **data/hora** e **motivo** no **Audit Log imutável** (visível ao Diretor na aba *Auditoria Anti-Fraude* do Dashboard).

## Fluxo E — Rotina Diária Recomendada (5 Minutos por Cargo)
- **Diretor Geral (08h00):** Abrir *Dashboard Executivo* → verificar alertas da *Bandeja do Turno* → aprovar pendências na *Consola de Alçadas (`Core`)* → passar 1 minuto na aba *Auditoria Anti-Fraude* filtrando por `CRITICAL`.
- **Comercial (08h30):** Responder cotações no *Simulador* → enviar *Pró-formas* → verificar *Contas a Receber / Clientes* em atraso.
- **Operações / Tráfego (08h00):** Ver *Bandeja do Turno* (cargas pagas sem despacho) → confirmar *Checklists* aprovados → despachar viagens em *Rotas & Planeamento* → acompanhar corredores EN100/EN230 no *GPS*.
- **Chefe de Oficina (08h00):** Usar o *Modo Terreno* → consultar *Ordens de Trabalho* e *Viaturas VOR* → requisitar peças ao Armazém → validar *Checklists* reprovados.
- **Fiel de Armazém (08h00):** Usar o *Modo Terreno* → verificar *Stock & Rupturas* → lançar *Entradas (Compras)* e atender *Saídas para OT CMMS*.
- **RH (diário/mensal):** Registar *Assiduidade*, monitorizar validade de cartas/CAM/exames HST no *Gabinete do Diretor de RH* e processar *Folha Salarial* no fecho do mês.
- **Motorista (antes de sair e ao chegar):** Abrir *App do Motorista* → confirmar *Checklist Pré-Viagem* → avançar estado da viagem com 1 toque → registar despesas do *Adiantamento* → emitir *POD* na descarga.

---

# CAPÍTULO 11 — SOS: RESOLUÇÃO RÁPIDA DE PROBLEMAS

| Problema / Dúvida | Causa Provável | Como Resolver em 10 Segundos |
| :--- | :--- | :--- |
| **"Não consigo ver o módulo X no menu"** | O seu perfil (RBAC) não tem permissão para esse departamento. | Confirme o seu cargo no canto superior direito. Apenas o Diretor Geral ou o RH podem alterar permissões na aba *Registo de Colaboradores*. |
| **"Um colaborador esqueceu-se da palavra-passe"** | PIN perdido ou bloqueado. | O RH ou o Diretor Geral vai a *RH & Motoristas › Registo de Colaboradores › Editar* e clica em **Gravar & Restaurar Código** (redefine para `123456` com troca obrigatória no próximo login). |
| **"A oficina não consegue avançar uma reparação"** | Orçamento acima de **200.000 Kz** aguarda alçada. | O Diretor Geral entra em *Governação & Decisão › Core / Direção* e aprova o orçamento com 1 clique. |
| **"O camião não aparece disponível para despacho"** | Está em oficina (**VOR**) ou sem **Checklist Pré-Viagem** aprovado. | Verifique em *Checklist 360°* ou conclua a OT aberta em *CMMS Oficina*. |
| **"Fiquei sem internet 3G na estrada"** | Zona sem cobertura móvel. | Aparece a barra âmbar de *Modo Offline*. Continue a registar normalmente — os dados ficam salvos no dispositivo e sincronizam quando o sinal voltar. Se emitir fatura sem rede, transmita-a em *Proformas & AGT › Contingência (48h)*. |
| **"Quero começar com os dados reais da minha empresa"** | O sistema ainda está com dados de demonstração. | Como Diretor Geral, clique em **`Empresa`** (canto superior direito) → configure NIF/Nome/IBAN/Logo → aba *Arranque Dia 1* → escreva **`LIMPAR`** e clique em **Iniciar Base Limpa (Modo Produção)**. |
| **"Preciso de encontrar um camião ou fatura depressa"** | Muitos registos no sistema. | Prima **`Ctrl + K`** (ou clique na barra de pesquisa no topo) e digite a matrícula, nome do motorista ou código da carga. |

---

*Manual Oficial de Operação Integral — NEXXUS Transportes Angola · Cobertura 100% dos 6 Pólos, 8 Áreas, Módulos, Abas, Botões, Documentos e Fluxos.*
