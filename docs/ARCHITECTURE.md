# Class Flow — Arquitetura

SaaS multi-tenant para gestão de aulas voltado a professores particulares e pequenas escolas.

## 1. Stack

| Camada       | Tecnologia                                                              |
|--------------|---------------------------------------------------------------------------|
| Backend      | Laravel 11 (PHP 8.3), API REST                                            |
| Frontend     | React 18 + TypeScript + Vite                                              |
| Banco        | MySQL 8.4                                                                 |
| Cache/Filas  | Redis 7 (cache, filas do Laravel, agendamento de lembretes)               |
| E-mail (dev) | Mailpit                                                                   |
| Infra local  | Docker + Docker Compose                                                   |

**Por que MySQL:** combinação mais consolidada com Laravel (documentação, hosting, tooling), suporte maduro a colunas JSON e índices compostos suficientes para o padrão de acesso por `tenant_id`, e menor custo operacional para a equipe manter no médio prazo. PostgreSQL seria uma alternativa igualmente válida (JSONB mais rico, melhor concorrência de escrita); a escolha aqui prioriza familiaridade/ecossistema sobre esses ganhos marginais para o volume de dados esperado no MVP.

## 2. Estratégia Multi-tenant

Modelo **single database, shared schema** com coluna `tenant_id` em todas as tabelas de domínio (row-level tenancy), não database-per-tenant.

**Justificativa:** com centenas/milhares de professores, provisionar e migrar um banco por tenant vira um problema operacional (migrations, backups, monitoramento). Shared schema com `tenant_id` indexado escala bem até dezenas de milhares de tenants e mantém operação simples. Se algum tenant grande precisar de isolamento físico no futuro, dá para migrar seletivamente sem redesenhar a aplicação (a abstração de repositório já isola esse detalhe).

**Implementação:**
- Tabela `tenants` representa a conta (professor autônomo ou escola pequena).
- Toda tabela de domínio tem `tenant_id` (FK, indexado, `NOT NULL`).
- Um Global Scope do Eloquent (`BelongsToTenant`) aplica `WHERE tenant_id = ?` automaticamente em todas as queries, resolvido a partir do usuário autenticado via middleware (`ResolveTenantMiddleware`), evitando vazamento de dados entre tenants por esquecimento de filtro manual.
- Um `Tenant` pode ter múltiplos `users` (papéis: `owner`, `teacher`, `assistant`) — suporta tanto o professor autônomo (tenant com 1 usuário) quanto pequenas escolas (múltiplos professores sob a mesma conta).

**Cuidado com route-model-binding implícito:** o middleware `SubstituteBindings` do Laravel roda antes da `tenant` middleware na pipeline (ela não está na lista de prioridade do framework), então um método de controller como `show(Student $student)` resolveria o model **sem** o global scope de tenant aplicado — vazando registros entre tenants. Os controllers de recurso devem receber o id (`show(int $student)`) e buscar explicitamente via `Model::query()->findOrFail($id)` dentro do método, ponto em que a middleware já rodou. Coberto por teste em `tests/Feature/StudentTest.php::test_professor_nao_consegue_ver_aluno_de_outro_tenant`.

## 3. Modelagem Inicial do Banco de Dados

### 3.1 Identidade e Tenancy
- `tenants` (id, name, slug, status, trial_ends_at, timestamps)
- `users` (id, tenant_id, name, email, password, role, google_account_id nullable, timestamps)

### 3.2 Domínio Acadêmico
- `students` (id, tenant_id, name, email, phone, guardian_name, guardian_phone, birth_date, status, notes)
- `lessons` (id, tenant_id, teacher_id→users, title, subject, starts_at, ends_at, status[scheduled|completed|canceled|rescheduled], recurrence_rule nullable, google_event_id nullable, google_meet_link nullable)
- `lesson_student` (pivot: lesson_id, student_id, attendance_status[pending|present|absent|justified], attendance_marked_at) — suporta aula individual (1 aluno) ou em grupo (N alunos) sem duas modelagens distintas.
- `lesson_reschedules` (id, lesson_id, previous_starts_at, previous_ends_at, new_starts_at, new_ends_at, reason, changed_by→users, created_at) — auditoria de reagendamentos.

### 3.3 Pagamentos de Alunos (controle de recebimentos do professor — MVP)
- `student_charges` (id, tenant_id, student_id, lesson_id nullable, amount, due_date, paid_at nullable, status[pending|paid|overdue|canceled], payment_method[pix|dinheiro|cartao|transferencia], notes)

Este módulo é deliberadamente simples (ledger manual) — é o professor cobrando o aluno, sem gateway integrado no MVP.

### 3.4 Billing do SaaS (assinatura da própria plataforma — preparado, não implementado no MVP)
- `plans` (id, name, price, billing_interval[monthly|yearly], max_students, features jsonb, is_active)
- `subscriptions` (id, tenant_id, plan_id, gateway, gateway_subscription_id, status[trialing|active|past_due|canceled|incomplete], trial_ends_at, current_period_start, current_period_end, cancel_at_period_end)
- `invoices` (id, tenant_id, subscription_id, gateway_invoice_id, amount, currency, status[open|paid|void|uncollectible], due_date, paid_at, pdf_url)
- `payment_methods` (id, tenant_id, gateway, gateway_payment_method_id, type[card|pix|boleto], brand, last4, is_default)
- `payment_gateway_events` (id, gateway, event_type, payload jsonb, processed_at, status) — log idempotente de webhooks
- `coupons` (id, code, discount_type[percent|fixed], discount_value, valid_from, valid_until, max_redemptions, times_redeemed)
- `coupon_redemptions` (id, coupon_id, tenant_id, subscription_id, redeemed_at)

Este é o módulo que a seção 5 (abstração de gateway) protege.

### 3.5 Notificações
- `notifications_log` (id, tenant_id, recipient_type[student|teacher], recipient_id, channel[email], type[lesson_reminder|reschedule|payment_due], payload jsonb, status[pending|sent|failed], scheduled_for, sent_at)

### 3.6 Integração Google
- `google_accounts` (id, user_id, google_id, access_token_encrypted, refresh_token_encrypted, expires_at, scopes)

## 4. Estrutura de Pastas

### Backend (`backend/`, Laravel)

Organização por **domínio** (bounded contexts leves, sem overengineering de DDD puro), não pelo padrão MVC genérico do Laravel:

```
backend/
  app/
    Domain/
      Tenancy/{Models,Actions,Middleware}
      Scheduling/{Models,Actions,Services}      # Lesson, reagendamento
      Students/{Models,Actions}
      Attendance/{Actions}
      StudentBilling/{Models,Actions}            # student_charges
      Billing/                                    # assinatura do SaaS
        Contracts/PaymentGatewayInterface.php
        Gateways/{StripeGateway,NullGateway}.php
        Models/
        Actions/
      Notifications/{Models,Jobs,Channels}
      GoogleIntegration/{Services,Jobs}
    Http/
      Controllers/Api/V1/
      Requests/
      Resources/
      Middleware/
    Jobs/
    Providers/
  routes/api.php
  database/{migrations,factories,seeders}
  tests/{Feature,Unit}
```

### Frontend (`frontend/`, React + TS + Vite)

Organização feature-first, para evitar a pasta `components/` genérica que caracteriza apps React "criados por IA":

```
frontend/
  src/
    app/            # bootstrap, rotas, providers globais
    features/
      auth/
      students/
      schedule/       # agenda, calendário, agendamento/reagendamento
      attendance/
      billing/        # cobranças de alunos
      settings/
    design-system/   # tokens, primitivos (Button, Input, Modal…), tema
    lib/             # api client (axios/fetch wrapper), hooks compartilhados
    styles/
```

**Identidade visual:** design tokens próprios (paleta, tipografia, espaçamento) em vez de tema padrão de biblioteca de componentes "pronta". Tailwind é aceitável como motor de utilitários, mas configurado com tokens customizados — não com a aparência default de templates admin genéricos.

## 5. Abstração de Pagamentos (Gateway-agnostic)

```php
interface PaymentGatewayInterface {
    public function createCustomer(Tenant $tenant): string;
    public function createSubscription(Tenant $tenant, Plan $plan, ?string $couponCode): SubscriptionResult;
    public function cancelSubscription(Subscription $subscription): void;
    public function updatePaymentMethod(Tenant $tenant, array $paymentMethodData): void;
    public function handleWebhook(Request $request): WebhookResult;
}
```

- A camada de domínio (`Domain\Billing\Actions\*`) depende apenas da interface.
- O binding concreto (`StripeGateway`, futuramente `MercadoPagoGateway` etc.) é resolvido via `config/payment.php` + `AppServiceProvider`, trocável por configuração, sem tocar em regra de negócio.
- Webhooks batem em uma rota única (`/api/webhooks/{gateway}`), validam assinatura e persistem em `payment_gateway_events` antes de processar (idempotência).
- No MVP, `NullGateway` (ou similar) implementa a interface sem chamar API externa nenhuma — permite testar todo o fluxo de assinatura/trial internamente antes de plugar um gateway real.

## 6. Integração Google Meet

- OAuth2 do Google conectado por usuário (`google_accounts`), com `access_token`/`refresh_token` criptografados (Laravel encrypted casts).
- Ao criar uma `lesson`, um Job (`Domain\GoogleIntegration\Jobs\CreateMeetLinkJob`) chama a Google Calendar API (evento com `conferenceData` do tipo Meet) usando o token do professor, salva `google_event_id` e `google_meet_link` na aula.
- Reagendamento atualiza o evento existente (mesmo `google_event_id`) em vez de recriar.
- O link fica disponível na aula para professor e alunos, e é injetado nas notificações/lembretes automaticamente.
- Falhas na API do Google não devem bloquear a criação da aula (job assíncrono via fila Redis, com retry); a aula existe mesmo se o link do Meet falhar e pode ser gerado depois.

## 7. Notificações e Lembretes

- Laravel Queues (driver Redis) para envio assíncrono.
- Laravel Scheduler (`schedule:run` via cron dentro do container) dispara um job periódico que varre aulas futuras e enfileira lembretes (ex.: 24h e 1h antes).
- Canal inicial: e-mail (via Mailpit em dev). Estrutura de `channel` em `notifications_log` permite adicionar WhatsApp/SMS depois sem redesenho.

## 8. Ambiente Docker (dev)

Serviços no `docker-compose.yml`:
- `backend` — PHP-FPM + Laravel
- `nginx` — reverse proxy para o backend
- `queue` — worker (`php artisan queue:work`), mesma imagem do backend
- `scheduler` — cron rodando `php artisan schedule:run` a cada minuto
- `frontend` — Vite dev server (HMR)
- `mysql` — com volume nomeado para persistência
- `redis`
- `mailpit`

Tudo sobe com `docker compose up`. Documentado em `README.md`.

## 9. Escalabilidade

- Stateless app servers (PHP-FPM) atrás de load balancer — permite escalar horizontalmente.
- Redis para cache de queries pesadas (ex.: agenda do mês) e para filas, evitando acoplar throughput de notificações ao tempo de resposta da API.
- Índices compostos `(tenant_id, starts_at)` em `lessons` para consultas de agenda/calendário eficientes por tenant.
- Paginação obrigatória em toda listagem (alunos, aulas, cobranças).
- Separação clara entre camada de domínio e infraestrutura (gateways, Google API) via interfaces, permitindo trocar implementações e escalar/mudar provedores sem reescrever regra de negócio.
- Filas segmentadas por prioridade (ex.: `notifications`, `integrations`) para que um pico de lembretes não atrase webhooks de pagamento.

## 10. Roadmap (MVP → evoluções)

**Sprint 0 — Setup (este momento):** repositório, Docker, esqueleto Laravel + React, migrations core, CI básico.

**Sprint 1 — Fundação:** autenticação (professores), modelo de tenant/users, CRUD de alunos.

**Sprint 2 — Agenda:** CRUD de aulas, calendário no frontend, agendamento e reagendamento com auditoria.

**Sprint 3 — Presença e Cobrança de Alunos:** controle de presença por aula, `student_charges` (lançar/marcar pago).

**Sprint 4 — Notificações:** lembretes automáticos por e-mail antes da aula, notificação de reagendamento.

**Sprint 5 — Google Meet:** OAuth Google, geração automática de sala ao criar aula, link nas notificações.

**Evoluções futuras:** billing do SaaS com gateway real (Stripe/Mercado Pago), cupons, múltiplos professores por escola com permissões refinadas, WhatsApp como canal de notificação, relatórios/dashboard financeiro.
