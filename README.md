# ALMA BRASA Steakhouse

Site institucional de um restaurante **fictício** (steakhouse contemporânea em Salvador, Bahia), criado como projeto de portfólio. Site estático em HTML5, CSS3 e JavaScript puro, sem frameworks e sem etapa de build, pronto para deploy na Netlify.

> **Conteúdo de demonstração.** Nome, endereço, telefone, WhatsApp, horários, pratos, preços e taxa de entrega são fictícios. Nenhum prêmio, história ou tradição real foi inventado.

## O que está implementado

- **Home** (`index.html`): header sticky com destaque da seção atual e menu mobile, hero, categorias, especialidade, história, experiência (mosaico assimétrico), reservas, delivery, galeria com filtro e lightbox, localização e rodapé.
- **Cardápio** (`cardapio.html`): 25 itens em 5 categorias com abas, busca por nome (ignora acentos), filtro de preço, ordenação, "somente disponíveis" e disponibilidade demonstrativa.
- **Carrinho / delivery**: adicionar, remover, aumentar e diminuir quantidade, observação por item, subtotal automático, persistência em LocalStorage, drawer em 3 etapas (itens → dados → resumo), entrega ou retirada, taxa de entrega demonstrativa e pedido mínimo (só para entrega). O botão **"Enviar pedido pelo WhatsApp"** abre o WhatsApp com a mensagem formatada. Não há pagamento.
- **Reservas**: validação (nome completo, telefone, e-mail opcional, data não passada, dia fechado, horário, pessoas), horários demonstrativos, resumo em modal e mensagem de WhatsApp. A reserva **nunca** é apresentada como confirmada. O status exibido é: *"Solicitação de reserva enviada. Aguarde a confirmação do restaurante."*
- Acessibilidade e SEO: HTML semântico, foco visível, navegação por teclado, focus trap nas camadas, `prefers-reduced-motion`, meta tags, Open Graph, Schema.org `Restaurant` (somente dados válidos), `robots.txt` e `sitemap.xml`.

## Estrutura

```
index.html · cardapio.html · 404.html
assets/images · assets/logo · assets/icons
css/  style.css · menu.css · animations.css · responsive.css
js/   config.js · main.js · menu.js · cart.js · booking.js · gallery.js
netlify.toml · robots.txt · sitemap.xml
```

## Como executar localmente

Não há dependências. Abra `index.html` no navegador ou, de preferência, sirva a pasta:

```bash
python3 -m http.server 8000
# acesse http://localhost:8000
```

## Configuração centralizada (`js/config.js`)

Todos os dados do restaurante ficam em um único arquivo: `RESTAURANT_NAME`, `WHATSAPP_NUMBER`, `RESTAURANT_ADDRESS`, `RESTAURANT_HOURS`, `DELIVERY_FEE`, `MIN_ORDER_VALUE`, `SOCIAL_MEDIA_LINKS`, horários de reserva e `MAPS_EMBED_URL` (Google Maps). Endereço, telefone, horários, taxa e redes sociais da página são preenchidos a partir dele. Para usar com um restaurante real, troque principalmente `WHATSAPP_NUMBER` (formato `5571912345678`).

O cardápio (nomes, descrições, preços, fotos e disponibilidade) fica no início de `js/menu.js`.

## Publicação na Netlify

1. Em *Add new site → Import an existing project*, conecte este repositório (ou arraste a pasta em *Deploy manually*).
2. **Build command:** vazio. **Publish directory:** `.` (já definido em `netlify.toml`).
3. Depois de publicar, troque `https://alma-brasa.netlify.app/` pelo domínio final em `index.html`, `cardapio.html` (canonical, Open Graph, JSON-LD), `robots.txt` e `sitemap.xml`.

## Limitações

- **Sem backend.** Pedidos e reservas são apenas mensagens montadas para o WhatsApp. A confirmação, a disponibilidade de entrega e o prazo dependem do restaurante. Não há pagamento, integração de reservas ou de delivery.
- **Fotografias.** Foram recortadas do mockup de referência (baixa resolução) e algumas se repetem entre itens do cardápio. Antes do uso real, troque-as por fotos próprias em `assets/images/` (WebP/AVIF) e ajuste o campo `image` em `js/menu.js`.
- **Google Fonts** (Cormorant Garamond, Montserrat e Oswald) são carregadas via CDN. Sem internet, o navegador usa fontes de reserva.
- O mapa é um espaço reservado até que `MAPS_EMBED_URL` seja preenchido.
