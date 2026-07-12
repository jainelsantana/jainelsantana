# Portfólio — Jainel Santana

Página pessoal estática, responsiva e acessível, criada com HTML5, CSS3 e JavaScript puro. O projeto não usa frameworks, backend, banco de dados, gerenciador de pacotes ou etapa de build.

## Estrutura

```text
page_jainel/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── assets/
│   ├── images/
│   │   ├── jainel-santana.png
│   │   └── og-jainel-santana.png
│   ├── icons/
│   │   └── favicon.png
│   └── projects/
├── robots.txt
├── sitemap.xml
└── README.md
```

## Recursos

- HTML semântico com `header`, `nav`, `main`, `section`, `article` e `footer`;
- metadados de SEO, Open Graph, Twitter Card e dados estruturados `Person`;
- layout mobile-first com Grid e Flexbox;
- uma coluna no celular, duas no tablet e até quatro em telas amplas;
- menu mobile acessível, com suporte à tecla `Escape`;
- modo claro e escuro com preferência persistida e respeito ao tema do sistema;
- filtros de projetos com estado acessível e anúncio de resultados;
- animações de entrada progressivas e respeito a `prefers-reduced-motion`;
- navegação funcional mesmo quando o JavaScript está desativado;
- estados de `hover`, `focus-visible` e `active`;
- links externos com abertura segura em nova aba.

## Executar localmente

Por ser um site estático, o `index.html` pode ser aberto diretamente. Para reproduzir o comportamento de um servidor web local:

```bash
python3 -m http.server 8000
```

Depois, acesse `http://localhost:8000`.

## Personalizar conteúdo

- textos e projetos: `index.html`;
- cores, tipografia, espaçamentos e pontos de quebra: variáveis no início de `css/style.css`;
- tema, menu, filtros, animações e navegação ativa: `js/main.js`;
- foto de perfil e card de compartilhamento: `assets/images/`.

Cada projeto usa o atributo `data-categories`. Para adicionar mais de uma categoria, separe os valores por espaço:

```html
<article class="project-card" data-categories="web dados automacao">
  <!-- conteúdo do projeto -->
</article>
```

## Publicação

O conteúdo pode ser publicado diretamente no GitHub Pages, Netlify, Vercel ou em qualquer servidor web convencional. Não há comando de compilação.

Os campos `canonical`, `og:url`, `og:image`, o JSON-LD, `robots.txt` e `sitemap.xml` estão configurados para:

```text
https://jainelsantana.github.io/jainelsantana_site/
```

Se o endereço de publicação mudar, atualize essas referências antes de publicar.
