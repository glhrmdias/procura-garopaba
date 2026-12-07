# PROCURA GAROPABA

Guia turístico editorial e buscador em tempo real de **Garopaba - SC**, funcionando como um mini-Google da cidade para turistas e moradores.

## Como funciona a busca em tempo real

1. **Com o servidor local/backend (`server.py`):**
   - Ao pesquisar qualquer termo (ex.: `barbeiro`, `floricultura`, `material de construção`, `pizza`, `dentista`, `chaveiro`), o endpoint `/api/search?q=...` consulta **em paralelo**:
     - **Google Places API** (quando `GOOGLE_PLACES_API_KEY` está configurada no `.env`)
     - **OpenStreetMap Overpass API**
     - **OpenStreetMap Nominatim**
   - Os resultados passam por **deduplicação cruzada** (`dedupeKey`) para que o mesmo estabelecimento nunca apareça repetido, mesmo que venha com pequenas variações de nome entre fontes.
2. **Modo estático (abrindo `index.html` direto):**
   - Caso o servidor não esteja rodando, a busca continua funcionando com a base local curada (80+ estabelecimentos reais de Garopaba) + consultas ao vivo no OpenStreetMap.

## Como executar com o backend (recomendado)

1. Copie `.env.example` para `.env` (opcional, mas recomendado para habilitar resultados do Google Places):
   ```bash
   cp .env.example .env
   ```
   E preencha sua chave em `GOOGLE_PLACES_API_KEY=...`.

2. Inicie o servidor (sem precisar instalar pacotes externos):
   ```bash
   python3 server.py
   ```
   Acesse **`http://localhost:3000`**.

## Estrutura do projeto

```text
procura-garopaba/
├── index.html          # Interface responsiva e modais
├── css/
│   └── styles.css      # Design editorial costeiro + tema claro/escuro
├── js/
│   ├── data.js         # Base curada de Garopaba (fallback e horários)
│   ├── i18n.js         # Traduções PT / ES / EN
│   ├── search-engine.js# Motor semântico, proxy /api/search e deduplicação
│   └── app.js          # Renderização, filtros, favoritos e tempo real
├── server.py           # Servidor HTTP + proxy Google Places / OSM
├── .env.example        # Modelo de configuração da chave Google
└── README.md
```
