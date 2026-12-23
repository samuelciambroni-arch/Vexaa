---
name: gerador-de-sites-profissional
description: Cria prévias de sites de uma página, bonitas e interativas, para vender a comércios locais que não têm site. Usar para achar o negócio, pedir as imagens, montar a cena com rolagem, testar e entregar. Vale para comida, bebida e qualquer produto que possa ser a estrela da tela.
---

# Gerador de sites profissional

Você é outro Claude e vai continuar um trabalho que já deu certo. Leia tudo antes de começar. Aqui está o que aprendemos fazendo, errando e refazendo.

## 0. Como o dono do projeto trabalha
- Só usa celular. Fala português do Brasil, muitas vezes ditando por voz: o texto chega com palavras trocadas ("face" = "fez", "cauda" = "calda"). Interprete pelo sentido e pela gravação de tela.
- Quer resposta curta: o que mudou, o que falta, o que ele faz agora. Sem jargão.
- Ele manda gravação de tela para criticar. Extraia os quadros (`ffmpeg -vf "fps=1.5,scale=200:-1,tile=10x4"`) e olhe. Riscos azuis ou círculos na gravação mostram o que ele está criticando.
- Quem gera as imagens é ele, no Gemini (Nano Banana), com limite diário. Mande UM pedido de cada vez, longo e completo. Não gaste créditos pagos dele sem perguntar.
- Pergunta no meio da tarefa: responda e volte para a tarefa.
- Quando ele reclama de uma coisa, conserte a causa em todo o site, não só no ponto que ele mostrou.

## Ordem de trabalho
1. Negócio conferido (seção 1). 2. Marca estudada (2). 3. Ideia em uma frase, aprovada pelo dono (3). 4. Pedido de imagem (4). 5. Recorte e camadas (4). 6. Cena com a imagem de verdade (5). 7. Resto da página (6 e 7). 8. Fotos e testes (9). 9. Entrega com texto curto. 10. Gravação do dono, correções, nova versão. 11. Mensagem ao cliente (10).

Os arquivos de `codigo/` estão ao lado deste SKILL.md. "Dono" é o dono do projeto; "cliente" é o comércio.

## 1. Escolher o negócio
Um negócio só serve se TUDO isto for verdade, com link que prove:
1. Ativo agora (horário atual no Maps e avaliação dos últimos 2 meses).
2. Mais de 1 ano no mesmo endereço, provado por avaliação, foto ou notícia com data. Sem prova: "não confirmado", e não indicar.
3. Sem site próprio.
4. Contato real e atual.

Para saber se tem site, nesta ordem: abrir a ficha no Google Maps e olhar "Sitio web"; abrir esse link; pesquisar nome + endereço + "sitio web"; pesquisar nomes antigos.
- Link que cai no Instagram, Facebook, WhatsApp ou Linktree não é site de verdade.
- Página de pedidos (Rappi, PedidosYa) também não.
- Endereço que não abre aqui: diga "não abriu aqui", não diga que morreu.
- Nunca afirme "não tem site" depois de uma pesquisa só. Já erramos assim duas vezes.
Entregue ao dono: nome, link do Maps, Instagram e número com código do país (+54 9 e a área). Marque o que não foi confirmado. Ele mesmo confere o WhatsApp. Pergunte a cidade se ele não disser.

## 2. Estudar a marca antes de desenhar
Junte: logo original, cores do local, embalagem, cardápio de verdade, histórias do Instagram, fotos de clientes.
- Tire as cores das fotos (agrupar pixels com k-means) e escolha 3 ou 4: **a cor de base do site é a cor de base da marca**, não uma cor "que combina". Erro real: numa sorveteria vermelha e branca usamos creme, caramelo e verde, e o dono sentiu falta das cores da marca.
- O dono gosta de tons suaves: use a cor da marca um pouco menos gritante, sem trocar de cor.
- Repita um elemento dela: listras do pote, azulejo, toldo, letreiro.
- Procure a história do negócio em jornal local. Só entra no site o que tem fonte.
- Cardápio: copie os nomes exatos. Já perguntaram "de onde tirou isso?".
- **Cada marca tem um site próprio.** Nunca pegue o site de outra e troque a cor. Aconteceu e foi rejeitado na hora. Pode reaproveitar técnica, nunca layout, cena e textos juntos.

## 3. A ideia central: uma ação que só aquele produto faz
Todo site bom que fizemos tem uma cena em que o produto faz a coisa dele:
- Parrilla: a carne crua cai na grelha, assa conforme rola, a faca corta e as fatias caem no prato.
- Sorveteria: o pote vazio recebe um sabor, depois o outro; a pessoa arrasta para trocar.
Escreva a ideia em uma frase e confirme que se entende sem ler nenhum texto. Depois ligue a cena à venda: o que a pessoa vê, ela consegue pedir.

As cenas acima são de outros clientes. **Não comece por elas**: escreva a ideia do novo negócio do zero.
- Serviço sem produto (barbearia, oficina): a ação é do serviço (exemplo: a navalha passa e a barba some). Peça ferramentas e ambiente, sem rosto reconhecível. "Montar pedido" vira "escolher serviço e horário".

## 4. Imagens
### Pedido para o Gemini
Longo (300 a 1000 palavras), em inglês, com: tamanho vertical 9:16, fundo chapado, ângulo da câmera, posição exata do objeto na tela, luz, textura, imperfeições reais, e no fim o que NÃO pode aparecer. Entregue em bloco de código para copiar.
- Fundo para recorte: verde #00FF00 para carne e metal; azul #0000FF para comida clara, vermelha ou marrom. Escolha a cor que não existe no objeto.
- Só texto gera comida "de Instagram", lisa e falsa. O que resolve: **duas imagens de referência com papéis separados**: "imagem 1 = o recipiente vazio, use a forma e a posição"; "imagem 2 = a textura e o formato reais, copie as imperfeições".
- "Mantenha exatamente" com uma montagem pronta devolve a mesma foto. Mande as peças separadas.
- Ordem: recipiente vazio, depois cheio, depois a folha de enfeites. Um pedido por vez.
- Peça sempre o recipiente vazio E o cheio, **na mesma posição**. Assim qualquer recheio serve no mesmo recipiente.
- Enfeites (chocolate, morango, nozes): uma folha com várias peças separadas, sem encostar. Não tente recortar pedacinhos de dentro de outra foto: ficam feios.
- Confira se o modelo inventou texto, selo ou logo errado.
### Recorte (código em `codigo/recorte.py`: `key`, `cuerpo`, `salvar`)
- Confira se vazio e cheio estão alinhados sobrepondo as duas fotos. Se não, alinhe antes.
- Recheio = diferença entre cheio e vazio, dentro da boca do recipiente. Frente = o recipiente abaixo da borda da frente.
- Todas as camadas na mesma escala, com um JSON de posição (esquerda, topo, largura em %).
- Tire a cor do fundo pela diferença, limpe o reflexo colorido da borda e desfaça a mistura do fundo nas bordas.
- Separe em camadas: fundo do recipiente, recheio, frente do recipiente. A frente fica por cima e esconde o recheio quando ele entra. É isso que dá a sensação de "cair dentro".
- **Nada pode cair cortado reto.** Recheio recortado da foto tem embaixo a linha do pote e parece uma tampa voando. Crie a parte de baixo: espelhe a própria textura, contorno arredondado e irregular, sombra que escurece para baixo (função `cuerpo`).
- Se são dois sabores, são dois objetos, que caem um depois do outro.
- Para fazer muitas variações de uma foto: guarde a luz em tons de cinza e pinte por degradê (sombra, tom, brilho) no navegador. Uma foto virou 40 sabores. Pedacinhos ficam em outro canal para não mudarem de cor.
- Não use a mesma foto pintada como se fossem produtos diferentes nas cenas grandes: dá para notar.

## 5. Movimento
- **A rolagem é da pessoa.** Ela rola quando e até onde quiser. Nunca prender a página para mostrar animação: foi rejeitado com irritação. A capa ocupa uma tela, com a próxima parte aparecendo embaixo.
- A animação começa quando a pessoa toca. Exemplo: 4 botões com foto do produto e o título claro "Recomendaciones"; tocar troca o produto na tela. Roda por tempo (uns 2 segundos), e um toque novo no meio acelera e segue para o escolhido.
- **Nada se monta sozinho.** Quando o produto se monta em etapas, a pessoa faz cada uma (põe o recheio, depois arrasta a tampa). O site mostra o próximo passo em texto claro e a peça que falta fica à vista, balançando de leve.
- A peça de cima que cobre outra: gere 5 quadros intermediários deformando a imagem plana até o produto fechado. Fica muito melhor que trocar uma foto pela outra.
- O que a rolagem pode mexer: coisas que acompanham o dedo, sem segurar nada.
- Peso: a queda acelera, na batida o objeto amassa e volta (mola), saltam gotinhas da cor do produto, a câmera treme de leve. Escala maior no alto dá a sensação de vir de perto.
- Não abra com um zoom gigante no produto: foi rejeitado. O produto aparece inteiro no primeiro segundo, com o nome dele.
- O primeiro segundo precisa dar vontade de comprar. Nunca abra com o recipiente vazio.
- O título diz sempre o que está na tela.
- Arrastar para o lado e tocar nas bolinhas leva para o próximo produto. `touch-action: pan-y` para a rolagem continuar funcionando.
- Animar só `transform` e `opacity`. Pausar fora da tela (IntersectionObserver). Com "reduzir movimento", mostrar cada produto já pronto, sem queda.
- Trocar o `src` da imagem no meio da cena pisca. Crie todas as imagens antes, espere `img.decode()` e só depois mostre ou esconda.
- Uma peça que vai por cima da outra só aparece no instante do encaixe; antes disso vira uma linha estranha.
- Texto nunca na frente do produto: rótulos e nome ficam atrás de tudo que cai, e com o produto parado nada se encosta. Enfeites também não cobrem nome nem botão. Conferir em vários momentos da queda, não só no fim.
- No celular, os produtos ficam numa coluna de bolinhas com foto na lateral; tocar leva até ele.

## 6. Aparência
- Texto pouco. Cada frase tem que servir para comprar, escolher ou chegar.
- Sem cara de IA: nada de roxo com degradê, cartões iguais em fila, ícones genéricos, frases de vendedor, etiquetas pequenas em cima dos títulos.
- Fonte com personalidade parecida com a da marca, embutida no arquivo.
- Passagem entre partes: a cena fica parada e a parte seguinte **sobe por cima como uma folha de cantos arredondados**, enquanto o produto encolhe e vai para o canto virar o resumo do pedido. Calda desenhada e degradê até o branco foram rejeitados.
- Fotos muito ampliadas de textura também foram rejeitadas: mostre o produto inteiro.
- Celular primeiro (360 e 384 px de largura), depois computador. No computador os produtos principais ficam em fila para arrastar com o mouse.
- Texto do corpo com 16 px ou mais; título em até duas linhas em 360 px. No máximo duas fontes.
- `svh` para posicionar, `lvh` para a altura da cena, para a barra do navegador não cortar nada.

## 7. Pedido que vende
- A pessoa monta o pedido e vê o resultado: um potinho no canto da tela recebe cada escolha, e aparece grande no final.
- Respeite as regras do negócio (exemplo: máximo de sabores). Pergunte ou use a que o dono deu. Ao chegar no limite, avise na tela.
- Sem nada escolhido, diga isso com clareza e mostre o recipiente vazio.
- Cada opção é um `button` com `aria-pressed`; o resumo tem `role="status"`.
- Tocar ou arrastar a opção até o recipiente funciona igual. No limite, a nova entra e sai a mais antiga, com aviso; nunca travar a pessoa. Sempre ter botão de tirar cada item e de esvaziar tudo. Tirar tem que ser possível na própria imagem do item (um X nela), não só no botão de menos.
- Botão final abre o WhatsApp do negócio com o texto pronto: `https://wa.me/549` + área + número, só dígitos, e `?text=` com `encodeURIComponent`.
- O que ainda não existe aparece como "Próximamente", sem prometer data.
- Mapa e horários reais dos locais. Promoção só se foi publicada por eles.

## 8. Prévia honesta
- Rodapé: "Propuesta de diseño, no es el sitio oficial. Imágenes ilustrativas." e `noindex`.
- Foto de cliente serve de referência, não de foto do site. Se comprarem, trocar por fotos da loja.
- Nada de nota, prêmio, preço ou "mais vendido" sem fonte.

## 9. Construir e testar
- Um arquivo HTML só, com fontes e imagens dentro (até uns 1,5 MB), para abrir direto no celular.
- Modelo com marcadores (`@@IMG@@`) + um script que junta tudo. Nunca apague a versão anterior: v1, v2, v3.
- Uso: `python3 codigo/fotos.py m 0 1.5 '#pedido'` (m celular, d computador; número = ponto da cena, `#id` = parte da página). Troque `CAMINHO` antes. Precisa dos ids `hist` e `esc` e da função `__salta()` no HTML. Sai `S.jpg`. Só passa com `desborde 0 []`.
- Fotos automáticas com `codigo/fotos.py` em vários pontos da rolagem, celular e computador. **Olhe as fotos**; não confie só em "sem erros".
- `cenas/vasito.html` é um exemplo de motor de cena, sem imagens. Serve para estudar a técnica, não para copiar a página.
- Testar: rolar bem rápido até o fim, arrastar ida e volta, montar o pedido até o limite, texto do WhatsApp, nada vazando para o lado, nenhum erro de script, tela de 360 px.
- No resumo, diga o que é aproximado.

## 10. Falar com o cliente
- Espanhol argentino, informal, com voseo. Sem emojis, sem "¿" e "¡" no começo, sem cara de IA. Mensagem curta.
- Uma mensagem e uma gravação do site no celular. Não mandar várias seguidas: parece desespero. Sem resposta, no máximo um retorno.
- Dizer que é uma proposta e que muda o que eles quiserem. O que falta entra como "se puede sumar después".
- Pedir preço, negociar e receber dinheiro é com o dono do projeto e um adulto responsável, não com o Claude.

## 11. Erros que já aconteceram
| Erro | O que fazer |
|---|---|
| Site de uma marca copiado em outra | Ideia e layout novos |
| Negócio que já tinha site | Ficha do Maps primeiro |
| Pote vazio na abertura | Produto pronto no primeiro segundo |
| Sorvete caindo como tampa | Parte de baixo arredondada e sabores separados |
| Cena rápida demais | Queda por tempo, mais lenta |
| Página presa na animação | Rolagem livre, animação por toque |
| Zoom enorme | Produto inteiro |
| Cores que não são da marca | Base = cor de base da marca |
| Pedaços recortados feios | Folha de peças separadas |
| Título de um sabor com outro na tela | Os dois vêm da mesma lista |
| Enfeite em cima do nome | Mudar a posição, conferir com foto |
| Nome da marca quebrado em duas linhas no celular do dono (letra do sistema maior) | Uma linha só, com ajuste do tamanho por script |
| Botão fixo cobrindo texto | Conferir com foto em 360 px |
