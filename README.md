# Monitor Climático para Canavial 🌾

Aplicação fullstack para consulta de dados climáticos, desenvolvida para auxiliar produtores de cana-de-açúcar no monitoramento de condições meteorológicas relevantes para o cultivo.

## 📋 Sobre o Projeto

Construção de uma aplicação onde o usuário informa o nome de uma cidade e recebe como resposta **as informações do clima atual** da região.

## 🚀 Como Executar o Projeto

### Pré-requisitos

- Docker (versão 20.10+)
- Docker Compose (versão 2.0+)

### Executando com Docker Compose

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd TESTE
```

2. Execute o projeto com um único comando:
```bash
docker compose up
```

3. Acesse a aplicação:
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:8000
   - **Documentação da API**: http://localhost:8000/docs

### Executando em Desenvolvimento (sem Docker)

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # No Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 🏗️ Arquitetura e Decisões Técnicas

### Backend (FastAPI)

**Estrutura:**
- `main.py`: Aplicação principal com rota `/weather`
- Comunicação assíncrona com APIs externas usando `httpx`
- Validação de dados com Pydantic
- CORS configurado para comunicação com frontend
- Health check endpoint para Docker

**Decisões:**
1. **API Open-Meteo**: Escolhida por não exigir autenticação e fornecer dados meteorológicos precisos
2. **Geocoding**: Implementado conversão de nome de cidade para coordenadas usando API de geocoding do Open-Meteo
3. **Códigos meteorológicos**: Mapeamento de códigos WMO para descrições em português
4. **Tratamento de erros**: Respostas HTTP apropriadas com mensagens descritivas
5. **Async/await**: Melhor performance em requisições HTTP

### Frontend (Next.js)

**Estrutura:**
- App Router (Next.js 14)
- TypeScript para type safety
- CSS Modules para estilos isolados
- Client-side rendering para interatividade

**Decisões:**
1. **Interface focada no produtor rural**: 
   - Recomendações práticas baseadas nas condições climáticas
   - Ícones visuais para rápida identificação
   - Alertas para condições críticas (geada, calor excessivo, ventos fortes)

2. **Dados priorizados**:
   - **Temperatura**: Fundamental para desenvolvimento da cana
   - **Precipitação**: Decisão sobre irrigação e aplicação de defensivos
   - **Umidade**: Indicador de necessidade de água
   - **Vento**: Importante para pulverizações

3. **Estados da aplicação**:
   - Loading: Feedback visual durante busca
   - Error: Mensagens claras de erro
   - Success: Dados apresentados de forma intuitiva

4. **Responsividade**: Layout adaptável para diferentes dispositivos

### Docker

**Estrutura:**
- Multi-stage build para otimizar tamanho das imagens
- Health check no backend para garantir disponibilidade
- Network dedicada para comunicação entre serviços
- Frontend aguarda backend estar saudável (depends_on com condition)

## 📊 Funcionalidades Implementadas

### Backend
- ✅ Endpoint `/weather` que recebe cidade e retorna clima atual
- ✅ Integração com Open-Meteo Geocoding API
- ✅ Integração com Open-Meteo Weather API
- ✅ Validação de entrada
- ✅ Tratamento de erros (cidade não encontrada, falha na API)
- ✅ Documentação automática com Swagger/OpenAPI
- ✅ Health check endpoint

### Frontend
- ✅ Busca de clima por nome de cidade
- ✅ Exibição de temperatura, umidade, vento e precipitação
- ✅ Ícones visuais baseados em condições climáticas
- ✅ Recomendações contextualizadas para agricultura
- ✅ Estados de loading e error
- ✅ Interface responsiva
- ✅ Design focado no contexto agrícola

## 🔄 Melhorias Futuras

### Funcionalidades
- [ ] Cache de resultados para reduzir chamadas à API
- [ ] Previsão para próximos dias (não apenas clima atual)
- [ ] Histórico de buscas do usuário
- [ ] Comparação entre múltiplas cidades
- [ ] Alertas push para condições críticas
- [ ] Gráficos de tendência climática
- [ ] Integração com dados de solo e cultivo
- [ ] API de recomendações agronômicas mais sofisticada

### Técnicas
- [ ] Testes unitários e de integração (pytest, Jest)
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Monitoramento e logs estruturados (Sentry, DataDog)
- [ ] Rate limiting na API
- [ ] Autenticação de usuários
- [ ] Database para persistência (PostgreSQL)
- [ ] Redis para cache
- [ ] Containerização otimizada com imagens Alpine
- [ ] Kubernetes para orquestração em produção
- [ ] CDN para assets estáticos

### UX/UI
- [ ] Modo escuro
- [ ] Localização automática do usuário
- [ ] Mapas interativos
- [ ] Múltiplos idiomas
- [ ] PWA para uso offline
- [ ] Notificações em tempo real

## 📁 Estrutura do Projeto

```
.
├── backend/
│   ├── main.py              # Aplicação FastAPI
│   ├── requirements.txt     # Dependências Python
│   ├── Dockerfile          # Configuração Docker
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── page.tsx         # Página principal
│   │       ├── page.module.css  # Estilos
│   │       ├── layout.tsx       # Layout base
│   │       └── globals.css      # Estilos globais
│   ├── package.json        # Dependências Node
│   ├── tsconfig.json       # Configuração TypeScript
│   ├── next.config.js      # Configuração Next.js
│   ├── Dockerfile          # Configuração Docker
│   └── .gitignore
├── docker-compose.yaml     # Orquestração dos serviços
├── .gitignore
└── README.md
```

## 🛠️ Tecnologias Utilizadas

**Backend:**
- Python 3.11
- FastAPI 0.109.0
- Uvicorn
- httpx (cliente HTTP assíncrono)
- Pydantic (validação de dados)

**Frontend:**
- Next.js 14
- React 18
- TypeScript
- CSS Modules

**DevOps:**
- Docker
- Docker Compose

**APIs Externas:**
- Open-Meteo Geocoding API
- Open-Meteo Weather API

## 📝 Notas

- A API Open-Meteo é gratuita e não requer autenticação
- Todas as comunicações externas usam HTTPS
- A aplicação está configurada para timezone America/Sao_Paulo
- Os códigos meteorológicos seguem o padrão WMO (World Meteorological Organization)