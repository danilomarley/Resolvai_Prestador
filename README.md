# ResolvAI Prestador

App web do **prestador de serviços** do marketplace ResolvAI: encontrar pedidos abertos na sua área, enviar propostas e acompanhar o resultado. Usa o mesmo backend do portal do contratante ([Resolvai_Backend_Node](https://github.com/danilomarley/Resolvai_Backend_Node)).

O escopo, os critérios de aceite e as decisões estão em [`ESCOPO.md`](ESCOPO.md). As rotas de API usadas estão em `docs/PRESTADOR.md` do backend.

## Telas

| Rota | Tela |
| --- | --- |
| `/login`, `/cadastro` | Entrada e cadastro livre do prestador |
| (modal, primeiro acesso) | Ativação do perfil profissional de quem já tem conta (PF/PJ, cidade, especialidades) |
| `/` | Início: indicadores e pedidos compatíveis recentes |
| `/pedidos` | Pedidos abertos, com filtros (categoria, cidade, urgência, texto, só compatíveis) e paginação |
| `/pedidos/:id` | Detalhe do pedido, galeria de fotos e painel da sua proposta |
| `?modal=proposta&pedido=:id` | Enviar ou editar proposta (formulário e revisão) |
| `/propostas` | Minhas propostas, com filtro por status, busca, edição e retirada |
| `?modal=perfil` | Perfil: dados da conta e áreas de atuação |

Modais ficam na URL (`?modal=...`): o botão voltar fecha e o F5 reabre. Filtros e páginas também ficam na URL.

## Rodando

```bash
npm install
cp .env.example .env   # API_PROXY_TARGET aponta para o backend local (porta 5172)
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento; o Vite encaminha `/api` ao backend |
| `npm run lint` | ESLint |
| `npm test` | Testes das regras e dos componentes |
| `npm run build` | Verifica os tipos e gera `dist/` |

### Variáveis

| Variável | Quando | Descrição |
| --- | --- | --- |
| `API_PROXY_TARGET` | desenvolvimento | Endereço do backend para o proxy do Vite (padrão `http://localhost:5172`). |
| `VITE_API_BASE_URL` | build de produção | URL da API (ex.: `https://resolvai-api.onrender.com`), lida **no build**. Uma API em outra origem exige o endereço deste app em `CORS_ALLOWED_ORIGINS` do backend. |

## Banco de dados

O app usa o modelo de fornecedor do backend: tabelas `especialidades`, `fornecedores` e `fornecedor_especialidades` (scripts `014` do backend) e a migração `supabase/migrations/20261109014627_reconcile_fornecedor_prestador.sql`, que reconcilia propostas e compatibilidade com o perfil profissional. Confira o schema antes de aplicar; sem a migração, rotas de pedidos e propostas podem responder 500. A lista de especialidades fica na tabela `especialidades`.

## Deploy

Static Site no Render, descrito em `render.yaml` (Blueprint): `npm ci && npm run build`, publicação de `dist` e duas regras de reescrita. `/api/*` é encaminhado para a API (`https://resolvai-api.onrender.com`) na mesma origem, então **não há CORS nem `VITE_API_BASE_URL`** neste deploy; o resto cai em `index.html` para o React Router funcionar com F5 e links diretos. Para apontar para outra API, troque o destino da primeira regra (ou defina `VITE_API_BASE_URL` no build e libere o endereço em `CORS_ALLOWED_ORIGINS` da API).

## Fluxo de trabalho

CI (`lint`, `test`, `build`) roda a cada push e PR. Mudanças entram por branch e PR para `main`.
