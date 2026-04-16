# Estudo de Caso: Geração de Testes de Aceitação com LLM no Janvas

Este documento explica, de forma direta e detalhada, o que foi implementado no repositório para aplicar a ideia do artigo **"Acceptance Test Generation with Large Language Models: An Industrial Case Study"** ao projeto **Janvas**.

O objetivo deste material é servir como apoio para conversa com orientador, banca, reunião de acompanhamento e redação do TCC.

## 1. Ideia central

A proposta foi pegar um fluxo real do sistema e transformá-lo em um pequeno pipeline inspirado no artigo:

1. descrever o comportamento como **história de usuário**
2. refinar isso para **cenários de aceitação em Gherkin**
3. transformar esses cenários em **testes executáveis automatizados**

Em vez de só citar o artigo no TCC, a implementação mostra uma aplicação concreta dentro do código do projeto.

## 2. Artigo usado como base

O trabalho foi inspirado pelo artigo:

- **Acceptance Test Generation with Large Language Models: An Industrial Case Study**

A ideia principal do artigo, simplificando, é:

- usar LLM para ajudar a derivar testes de aceitação
- representar comportamento esperado de forma estruturada
- converter esses cenários em testes realmente executáveis
- avaliar se isso ajuda o fluxo de validação funcional

No Janvas, essa ideia foi adaptada para um caso menor, controlado e demonstrável.

## 3. Fluxo escolhido no Janvas

O fluxo selecionado foi o de **compor uma nova mensagem na Inbox**.

Motivos da escolha:

- é um fluxo funcional completo
- tem regras de validação claras
- possui estados visíveis de interface
- permite verificar resultado de sucesso de forma objetiva
- é adequado para escrita em Gherkin

### Regras principais desse fluxo

- o usuário precisa escolher uma disciplina
- o usuário precisa selecionar pelo menos um destinatário
- o usuário precisa preencher assunto e corpo da mensagem
- o sistema oferece dois modos de envio:
  - conversa compartilhada
  - mensagens privadas separadas
- no modo de conversa compartilhada, a interface deve abrir a conversa criada
- no modo de mensagens privadas separadas, a interface deve voltar para a Inbox com indicação de envio em fila

## 4. O que foi implementado

Foram implementadas quatro partes principais.

### 4.1. Artefatos textuais da geração de testes

Esses arquivos representam a parte "LLM e especificação":

- [apps/web/acceptance/compose-message.user-story.md](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\acceptance\compose-message.user-story.md)
- [apps/web/acceptance/compose-message.feature](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\acceptance\compose-message.feature)
- [apps/web/acceptance/prompts/autouat.prompt.md](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\acceptance\prompts\autouat.prompt.md)
- [apps/web/acceptance/prompts/test-flow.prompt.md](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\acceptance\prompts\test-flow.prompt.md)

Esses arquivos mostram a cadeia de transformação:

- a história de usuário expressa a necessidade funcional
- o arquivo `.feature` expressa critérios de aceitação em Gherkin
- os prompts mostram como uma LLM pode ser orientada para gerar os cenários e os testes

### 4.2. Mock controlado do Canvas

Para que os testes não dependam da API real do Canvas, foi criado um mock local:

- [apps/web/src/lib/acceptance-test-canvas.ts](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\src\lib\acceptance-test-canvas.ts)

Esse mock:

- simula usuário autenticado
- simula disciplinas
- simula pessoas por disciplina
- simula conversas da Inbox
- simula criação de conversa
- simula envio de mensagem

Isso é importante porque testes de aceitação precisam ser reprodutíveis. Se dependessem da API real, os resultados poderiam variar por rede, credenciais, conteúdo externo ou instabilidade do serviço.

### 4.3. Integração do mock com a lógica já existente

O mock foi conectado ao fluxo real do sistema em:

- [apps/web/src/lib/canvas.ts](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\src\lib\canvas.ts)

Na prática, esse arquivo agora consegue trabalhar em dois modos:

- modo normal, usando Canvas real
- modo de teste de aceitação, usando o mock

O gatilho do modo de teste é uma chave de API especial de teste.

### 4.4. Testes executáveis e instrumentação da interface

Para que o navegador automatizado consiga operar a tela com estabilidade, a interface recebeu seletores próprios:

- [apps/web/src/app/inbox/new/compose-message-form.tsx](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\src\app\inbox\new\compose-message-form.tsx)
- [apps/web/src/app/inbox/page.tsx](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\src\app\inbox\page.tsx)
- [apps/web/src/app/inbox/[conversationId]/page.tsx](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\src\app\inbox\[conversationId]\page.tsx)

Esses `data-testid` existem para o teste localizar elementos com menos fragilidade do que seletores baseados em CSS visual.

Os testes executáveis foram criados em:

- [apps/web/tests/acceptance/compose-message.spec.ts](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\tests\acceptance\compose-message.spec.ts)

A configuração do framework de teste está em:

- [apps/web/playwright.config.ts](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\playwright.config.ts)

## 5. O que os testes verificam

Hoje a suíte cobre três cenários principais.

### Cenário 1. O envio só habilita quando o formulário está completo

O teste verifica que:

- o botão começa desabilitado
- o usuário seleciona destinatário
- o usuário preenche assunto
- o usuário preenche mensagem
- o botão passa a ficar habilitado

### Cenário 2. Envio em modo de conversa compartilhada

O teste verifica que:

- o usuário preenche o formulário
- escolhe envio em thread compartilhada
- envia a mensagem
- o sistema abre a conversa criada
- aparece feedback visual de sucesso
- o conteúdo enviado aparece na conversa

### Cenário 3. Envio em modo de mensagens privadas separadas

O teste verifica que:

- o usuário muda o modo de entrega
- seleciona destinatário
- envia a mensagem
- o sistema volta para a Inbox
- aparece feedback de envio em fila

## 6. Estrutura metodológica que você pode explicar no TCC

Se você precisar explicar isso em linguagem acadêmica, uma forma simples é:

### Problema

Escrever testes de aceitação manualmente demanda tempo e esforço, principalmente quando é preciso transformar requisitos textuais em cenários executáveis.

### Hipótese prática

Uma LLM pode auxiliar na derivação de artefatos intermediários, como histórias de usuário e cenários Gherkin, reduzindo o esforço de estruturação dos testes funcionais.

### Estratégia adotada

- escolher um fluxo funcional real do sistema
- representar esse fluxo como história de usuário
- gerar cenários de aceitação em formato estruturado
- converter esses cenários em testes executáveis
- validar se o comportamento esperado do sistema é de fato testável de ponta a ponta

### Adaptação feita no Janvas

No artigo, a geração de testes é discutida em contexto industrial. No Janvas, a abordagem foi usada como **prova de conceito controlada**, com mock de dados e foco em reprodutibilidade.

## 7. Como rodar isso localmente

Este ambiente onde a implementação foi feita **não tinha `node`, `npm` nem `bun` instalados**, então os testes não puderam ser executados aqui. O código foi preparado, mas a execução precisa ser feita numa máquina com runtime JavaScript instalado.

### Pré-requisito

Instalar **Node.js** no computador.

Depois disso, no diretório raiz do projeto:

```powershell
cd C:\Users\henri\Documents\GitHub\canvas-wrapper-test
npm install
```

Em seguida, para rodar os testes de aceitação do web app:

```powershell
cd C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web
npm run acceptance:test
```

Se quiser ver o navegador abrindo:

```powershell
npm run acceptance:test:headed
```

Também é possível chamar a partir da raiz:

```powershell
cd C:\Users\henri\Documents\GitHub\canvas-wrapper-test
npm run acceptance:web
```

## 8. O que o orientador provavelmente vai perguntar

### "Isso realmente usa IA?"

Sim, no sentido metodológico do trabalho.

A IA entra na etapa de **geração e refinamento dos artefatos de teste**, especialmente:

- construção da história de usuário
- refinamento para Gherkin
- transformação em testes executáveis

O repositório preserva esses artefatos como evidência concreta do processo.

### "Mas o teste foi gerado ou escrito manualmente?"

Na prática, houve curadoria e adaptação humana.

Isso é compatível com uma abordagem séria de TCC, porque:

- o artigo também não elimina supervisão humana
- testes de aceitação precisam de ajuste ao sistema real
- o importante é mostrar que a LLM apoia a transformação do requisito em teste estruturado

### "Por que criar um mock?"

Porque o objetivo aqui não era testar o Canvas real, e sim demonstrar a geração de testes de aceitação para o **comportamento funcional do Janvas** de forma reprodutível.

Sem mock, o resultado dependeria de:

- credenciais
- estado externo da conta
- conectividade
- dados variáveis da API

### "Isso já serve como prova de conceito?"

Sim.

Como prova de conceito, este trabalho mostra:

- um fluxo real escolhido no sistema
- especificação textual do comportamento
- estruturação formal em Gherkin
- automação executável
- isolamento da dependência externa

## 9. Como apresentar isso amanhã em 2 a 3 minutos

Você pode explicar assim:

> Eu peguei um artigo sobre geração de testes de aceitação com LLM e apliquei a ideia em um fluxo real do meu projeto, o envio de mensagens na Inbox do Janvas. A implementação foi organizada como um pipeline: primeiro a história de usuário, depois os cenários de aceitação em Gherkin e, por fim, testes automatizados executáveis com Playwright. Para garantir reprodutibilidade, eu criei um mock do Canvas, evitando dependência da API real. Assim, eu consigo mostrar no TCC não só a revisão bibliográfica, mas uma aplicação prática e verificável da abordagem proposta no artigo.

## 10. Resumo curto para colocar no TCC

Uma versão curta, pronta para adaptar:

> Neste trabalho, a abordagem descrita em *Acceptance Test Generation with Large Language Models: An Industrial Case Study* foi adaptada ao sistema Janvas como prova de conceito. Escolheu-se o fluxo de composição de mensagens da Inbox, que foi descrito em forma de história de usuário, refinado em cenários Gherkin e convertido em testes automatizados executáveis. Para garantir reprodutibilidade e independência de serviços externos, foi criado um mock da API Canvas. O resultado demonstra a viabilidade de usar LLMs como apoio à geração estruturada de testes de aceitação em um contexto real de software.

## 11. Arquivos mais importantes para mostrar ao orientador

Se você precisar abrir poucos arquivos na reunião, eu sugiro mostrar estes nesta ordem:

1. [README-ACCEPTANCE-TEST-GENERATION.md](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\README-ACCEPTANCE-TEST-GENERATION.md)
2. [compose-message.user-story.md](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\acceptance\compose-message.user-story.md)
3. [compose-message.feature](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\acceptance\compose-message.feature)
4. [compose-message.spec.ts](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\tests\acceptance\compose-message.spec.ts)
5. [acceptance-test-canvas.ts](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\apps\web\src\lib\acceptance-test-canvas.ts)

## 12. Limitações atuais

- os testes não foram executados neste ambiente por falta de runtime JavaScript
- a prova de conceito cobre apenas um fluxo funcional
- há curadoria humana na passagem de requisito para teste
- a abordagem ainda não mede quantitativamente tempo economizado, cobertura ou custo

## 13. Próximos passos possíveis

Se você quiser evoluir isso depois, os próximos passos mais naturais são:

- aplicar a mesma abordagem a outro fluxo do Janvas
- comparar teste manual versus teste derivado com apoio de LLM
- medir esforço, cobertura e manutenibilidade
- discutir ameaças à validade e limites da abordagem
