# bora. - App de Delivery 🍔

O **bora.** é uma interface de aplicativo de delivery moderna e responsiva, desenvolvida como projeto final para a disciplina de Design II do curso Técnico em Informática. O projeto foca na experiência do usuário (UX/UI), design system e consumo de APIs REST.

## 🚀 Tecnologias Utilizadas

*   **Front-end:** Next.js (React), TypeScript
*   **Estilização:** Tailwind CSS / CSS Modules (Design System baseado no Figma)
*   **Back-end / Banco de Dados:** Supabase (Autenticação e dados)
*   **Consumo de API:** Axios
*   **Deploy:** Vercel e GitHub
*   **Design:** Figma (Protótipo)

## ✨ Funcionalidades

*   **Listagem de Restaurantes:** Navegação por categorias e busca.
*   **Catálogo de Pratos:** Visualização de detalhes do prato, preço e restaurante associado.
*   **Perfil do Usuário:** Visualização de dados do usuário e favoritos.
*   **Carrinho de Compras:** Adição de itens e cálculo de total (se implementado).
*   **Modo Demonstração:** Sistema de fallback inteligente que exibe dados de exemplo caso a API principal (`apifakedelivery.vercel.app`) esteja fora do ar, garantindo que a interface nunca quebre.

## 🔗 Links do Projeto

*   **Aplicação Online (Deploy):** [Clique aqui para acessar o app no Vercel](https://bora-delivery-liard.vercel.app)
*   **Protótipo no Figma:** [Clique aqui para ver o design original](COLOQUE_O_LINK_DO_SEU_FIGMA_AQUI)
*   **Repositório:** [GitHub - lucas87mota-droid/bora-delivery](https://github.com/lucas87mota-droid/bora-delivery)

## 🛠️ Como rodar o projeto localmente

1. Clone o repositório:
```bash
git clone https://github.com/lucas87mota-droid/bora-delivery.git```

2. Acesse a pasta do projeto:
```bash
cd bora-delivery```

3. Instale as dependências:
```bash
npm install```

4. Crie um arquivo .env.local na raiz do projeto e adicione as variáveis do Supabase (conforme as instruções do arquivo LEIA-ME-SUPABASE.txt).

5. Inicie o servidor de desenvolvimento:
```bash
npm run dev```

6. Abra http://localhost:3000 no seu navegador.

👨‍💻 Autor
Desenvolvido por Lucas Mota como parte dos requisitos da disciplina de Design II.


**Lembre-se:** Troque o texto `COLOQUE_O_LINK_DO_SEU_FIGMA_AQUI` pelo link real do seu protótipo no Figma, se você tiver um link público para ele.

