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

## 1. Escolher o negócio
Um negócio só serve se TUDO isto for verdade, com link que prove:
1. Ativo agora (horário atual no Maps e avaliação dos últimos 2 meses).
2. Mais de 1 ano no mesmo endereço.
3. Sem site próprio.
4. Contato real e atual.

Para saber se tem site, nesta ordem: abrir a ficha no Google Maps e olhar "Sitio web"; abrir esse link; pesquisar nome + endereço + "sitio web"; pesquisar nomes antigos.
- Link que cai no Instagram, Facebook, WhatsApp ou Linktree não é site de verdade.
- Página de pedidos (Rappi, PedidosYa) também não.
- Endereço que não abre aqui: diga "não abriu aqui", não diga que morreu.
- Nunca afirme "não tem site" depois de uma pesquisa só. Já erramos assim duas vezes.
Mande nome, link do Maps, Instagram e número. O dono confere o WhatsApp.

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

## 4. Imagens
### Pedido para o Gemini
Longo (300 a 1000 palavras), em inglês, com: tamanho vertical 9:16, fundo chapado, ângulo da câmera, posição exata do objeto na tela, luz, textura, imperfeições reais, e no fim o que NÃO pode aparecer. Entregue em bloco de código para copiar.
- Fundo para recorte: verde #00FF00 para carne e metal; azul #0000FF para comida clara, vermelha ou marrom. Escolha a cor que não existe no objeto.
- Só texto gera comida "de Instagram", lisa e falsa. O que resolve: **duas imagens de referência com papéis separados**: "imagem 1 = o recipiente, mantenha igual"; "imagem 2 = a textura e o formato reais, copie as imperfeições".
- "Mantenha exatamente" com uma montagem pronta devolve a mesma foto. Mande as peças separadas.
- Peça sempre o recipiente vazio E o cheio, **na mesma posição**. Assim qualquer recheio serve no mesmo recipiente.
- Enfeites (chocolate, morango, nozes): uma folha com várias peças separadas, sem encostar. Não tente recortar pedacinhos de dentro de outra foto: ficam feios.
- Confira se o modelo inventou texto, selo ou logo errado.
### Recorte (código em `codigo/recorte.py`)
- Tire a cor do fundo pela diferença, limpe o reflexo colorido da borda e desfaça a mistura do fundo nas bordas.
- Separe em camadas: fundo do recipiente, recheio, frente do recipiente. A frente fica por cima e esconde o recheio quando ele entra. É isso que dá a sensação de "cair dentro".
- **Nada pode cair cortado reto.** Recheio recortado da foto tem embaixo a linha do pote e parece uma tampa voando. Crie a parte de baixo: espelhe a própria textura, contorno arredondado e irregular, sombra que escurece para baixo (função `cuerpo`).
- Se são dois sabores, são dois objetos, que caem um depois do outro.
- Para fazer muitas variações de uma foto: guarde a luz em tons de cinza e pinte por degradê (sombra, tom, brilho) no navegador. Uma foto virou 40 sabores. Pedacinhos ficam em outro canal para não mudarem de cor.
- Não use a mesma foto pintada como se fossem produtos diferentes nas cenas grandes: dá para notar.

## 5. Movimento
- A rolagem controla a cena (`position: sticky`), com suavização. Rolar devagar mostra tudo; rolar rápido não pode pular nem deixar a cena pela metade: reserve um trecho final parado, com a cena completa, antes de soltar a página.
- Dê espaço: pelo menos 1,5 tela de rolagem por troca. "Está indo muito rápido" foi reclamação repetida.
- Peso: a queda acelera, na batida o objeto amassa e volta (mola), saltam gotinhas da cor do produto, a câmera treme de leve. Escala maior no alto dá a sensação de vir de perto.
- Não abra com um zoom gigante no produto: foi rejeitado. O produto aparece inteiro no primeiro segundo, com o nome dele.
- O primeiro segundo precisa dar vontade de comprar. Nunca abra com o recipiente vazio.
- O título diz sempre o que está na tela.
- Arrastar para o lado e tocar nas bolinhas leva para o próximo produto. `touch-action: pan-y` para a rolagem continuar funcionando.
- Animar só `transform` e `opacity`. Pausar fora da tela (IntersectionObserver). Respeitar "reduzir movimento".
- Trocar o `src` da imagem no meio da cena pisca. Crie todas as imagens antes e mostre ou esconda.

## 6. Aparência
- Texto pouco. Cada frase tem que servir para comprar, escolher ou chegar.
- Sem cara de IA: nada de roxo com degradê, cartões iguais em fila, ícones genéricos, frases de vendedor, etiquetas pequenas em cima dos títulos.
- Fonte com personalidade parecida com a da marca, embutida no arquivo.
- Passagem entre partes: **degradê simples** da cor da cena para a cor da página. Calda escorrendo desenhada foi rejeitada.
- Fotos muito ampliadas de textura também foram rejeitadas: mostre o produto inteiro.
- Celular primeiro (360 e 384 px de largura), depois computador. No computador os produtos principais ficam em fila para arrastar com o mouse.
- `svh` para posicionar, `lvh` para a altura da cena, para a barra do navegador não cortar nada.

## 7. Pedido que vende
- A pessoa monta o pedido e vê o resultado: um potinho no canto da tela recebe cada escolha, e aparece grande no final.
- Respeite as regras do negócio (exemplo: máximo de sabores). Pergunte ou use a que o dono deu.
- Botão final abre o WhatsApp do negócio com o texto pronto.
- O que ainda não existe aparece como "Próximamente", sem prometer data.
- Mapa e horários reais dos locais. Promoção só se foi publicada por eles.

## 8. Prévia honesta
- Rodapé: "Propuesta de diseño, no es el sitio oficial. Imágenes ilustrativas." e `noindex`.
- Foto de cliente serve de referência, não de foto do site. Se comprarem, trocar por fotos da loja.
- Nada de nota, prêmio, preço ou "mais vendido" sem fonte.

## 9. Construir e testar
- Um arquivo HTML só, com fontes e imagens dentro (até uns 1,5 MB), para abrir direto no celular.
- Modelo com marcadores (`@@IMG@@`) + um script que junta tudo. Nunca apague a versão anterior: v1, v2, v3.
- Fotos automáticas com `codigo/fotos.py` em vários pontos da rolagem, celular e computador. **Olhe as fotos**; não confie só em "sem erros".
- Testar: arrastar ida e volta, montar o pedido até o limite, texto do WhatsApp, nada vazando para o lado, nenhum erro de script, tela de 360 px.
- No resumo, diga o que é aproximado.

## 10. Falar com o cliente
- Espanhol argentino, informal, com voseo. Sem emojis, sem "¿" e "¡" no começo, sem cara de IA. Mensagem curta.
- Uma mensagem e uma gravação do site no celular. Não mandar várias seguidas: parece desespero.
- Dizer que é uma proposta e que muda o que eles quiserem. O que falta entra como "se puede sumar después".
- Pedir preço, negociar e receber dinheiro é com o dono do projeto e um adulto responsável, não com o Claude.

## 11. Erros que já aconteceram
| Erro | O que fazer |
|---|---|
| Site de uma marca copiado em outra | Ideia e layout novos |
| Negócio que já tinha site | Ficha do Maps primeiro |
| Pote vazio na abertura | Produto pronto no primeiro segundo |
| Sorvete caindo como tampa | Parte de baixo arredondada e sabores separados |
| Cena rápida demais | Mais rolagem por troca |
| Zoom enorme | Produto inteiro |
| Cores que não são da marca | Base = cor de base da marca |
| Pedaços recortados feios | Folha de peças separadas |
| Título de um sabor com outro na tela | Os dois vêm da mesma lista |
| Botão fixo cobrindo texto | Conferir com foto em 360 px |

## 12. Ordem de trabalho
1. Negócio conferido. 2. Marca estudada. 3. Ideia em uma frase, aprovada. 4. Pedido de imagem. 5. Recorte e camadas. 6. Cena com a imagem de verdade. 7. Resto da página. 8. Fotos e testes. 9. Entrega com texto curto. 10. Gravação do dono, correções, nova versão. 11. Mensagem ao cliente.
