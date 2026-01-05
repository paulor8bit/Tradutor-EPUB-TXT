# 📚 Tradutor Pro: EPUB & TXT

![Status](https://img.shields.io/badge/Status-Est%C3%A1vel-green)
![Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini-blue)
![React](https://img.shields.io/badge/Framework-React%2019-indigo)

O **Tradutor Pro** é uma ferramenta de alta performance projetada para traduzir livros e documentos inteiros nos formatos **EPUB** e **TXT** para o Português Brasileiro. Utilizando o poder da inteligência artificial do **Google Gemini (gemini-3-flash-preview)**, a aplicação garante traduções literárias naturais enquanto preserva a estrutura original do arquivo.

---

## 🚀 Funcionalidades Principais

- **Preservação de Estrutura (EPUB):** Traduz o conteúdo interno (HTML/XHTML) mantendo metadados, imagens, folhas de estilo (CSS) e a navegação do livro original.
- **Tradução Granular:** Divide arquivos grandes em "chunks" (blocos) inteligentes para evitar perda de contexto e respeitar os limites da API.
- **Monitoramento em Tempo Real:** 
  - Barra de progresso detalhada (Blocos processados vs. Total).
  - Terminal de logs "Live" mostrando a tradução ocorrendo linha por linha.
- **Gerenciamento de Cota (Rate Limit):** Detecta automaticamente erros de limite de requisição (Erro 429) e oferece um sistema de "Pausa e Retomada" para garantir que nenhum arquivo falhe no meio do processo.
- **Segurança e Privacidade:** O processamento ocorre via cliente-servidor direto com a Google; seus arquivos não são armazenados em nenhum banco de dados intermediário.

---

## 🛠️ Tecnologias Utilizadas

- **React 19:** Interface reativa e moderna.
- **@google/genai:** SDK oficial para integração com o modelo Gemini 3.
- **JSZip:** Manipulação de arquivos EPUB (que são, na verdade, pacotes ZIP).
- **Tailwind CSS:** Estilização elegante e responsiva com foco em UX.
- **TypeScript:** Segurança de tipos e melhor manutenção de código.

---

## ⚙️ Como a Aplicação Funciona?

1. **Upload:** O usuário carrega um arquivo `.epub` ou `.txt`.
2. **Descompressão:** Para EPUBs, o `JSZip` extrai todos os documentos internos.
3. **Segmentação:** O texto é limpo de tags HTML temporariamente (para análise) e dividido em blocos que não excedam os limites de tokens da IA.
4. **Tradução via Gemini:** Cada bloco é enviado para o modelo `gemini-3-flash-preview` com instruções de sistema rigorosas para manter o tom literário e não alterar tags estruturais.
5. **Reconstrução:** Os blocos traduzidos são reinseridos em seus respectivos arquivos originais.
6. **Download:** O `JSZip` empacota novamente os arquivos e gera um novo arquivo traduzido para download imediato.

---

## 💻 Instalação e Uso Local

Se você deseja executar este projeto em sua própria máquina, siga os passos abaixo:

### Pré-requisitos

- **Node.js** (v18 ou superior recomendado)
- Uma **Chave de API do Google Gemini** (Obtenha em [ai.google.dev](https://ai.google.dev/))

### Passo a Passo

1. **Clone o Repositório:**
   ```bash
   git clone https://github.com/seu-usuario/tradutor-pro-epub.git
   cd tradutor-pro-epub
   ```

2. **Configure a Variável de Ambiente:**
   A aplicação espera uma chave de API para funcionar. No ambiente de desenvolvimento, você pode configurar isso no seu arquivo de ambiente ou diretamente no processo:
   
   - Crie um arquivo `.env` na raiz do projeto:
     ```env
     API_KEY=SUA_CHAVE_AQUI
     ```

3. **Inicie o Servidor de Desenvolvimento:**
   *Nota: Como este projeto utiliza módulos ES6 diretamente via CDN (esm.sh) no `index.html`, você pode apenas servir a pasta raiz com qualquer servidor estático.*
   
   Usando Python:
   ```bash
   python -m http.server 8000
   ```
   Ou usando Node (servidor estático):
   ```bash
   npx serve .
   ```

4. **Acesse no Navegador:**
   Abra `http://localhost:8000` (ou a porta indicada).

---

## 📄 Notas de Versão (v2.1)

- Adicionado suporte a `systemInstruction` para traduções mais precisas.
- Implementado sistema de pausa para erros `429 (Too Many Requests)`.
- Novo terminal de logs com auto-scroll e cursor pulsante.
- Otimização do `chunking` de arquivos XHTML para livros extremamente longos.

---

## ⚖️ Licença

Este projeto é distribuído sob a licença MIT. Sinta-se à vontade para clonar, modificar e distribuir.

