# Ata Fácil

Aplicativo gratuito e de código aberto que **grava uma reunião, redige a ata em português do Brasil** e entrega o documento pronto em **Word (editável) e PDF**, para a pessoa conferir, corrigir e colher as assinaturas.

Nasceu para ajudar quem ainda escreve ata à mão no livro de atas: associações, igrejas, escolas, condomínios, cooperativas, entidades filantrópicas.

> **Status:** versão inicial, em testes. Ainda não foi usada em assembleias reais. Faça um ensaio antes (veja a seção 5).

---

## 1. O que o app faz

- Grava a reunião no celular. O áudio é salvo a cada 5 segundos, então uma falha não perde tudo.
- Transcreve e redige a ata em português do Brasil, com acentuação, usando o Google Gemini.
- Marca com `[CONFERIR]` tudo o que a IA não tem certeza, em vez de inventar.
- Permite editar o texto na tela.
- Gera **Word (.docx)** e **PDF**, com opção de **compartilhar** (WhatsApp, e-mail etc.).
- Formatação padrão de ata: Arial 12, justificado, espaçamento 1,15, margens 3 cm (superior e esquerda) e 2 cm (inferior e direita). Tudo pode ser mudado.
- Backup opcional no **Google Drive**, na conta Gmail escolhida.
- Funciona como app instalado na tela inicial do celular (PWA).

## 2. Por que o app precisa de um endereço "https"

Esta é a dúvida mais comum, então vai em linguagem simples.

**O problema.** O Ata Fácil não é um aplicativo de loja (Play Store ou App Store). É um **site** que se comporta como app. Para usar o microfone, o navegador exige que o site seja **seguro**: o endereço precisa começar com `https://` (o cadeado). Isso protege você: sem essa regra, qualquer arquivo ou site poderia ligar o seu microfone sem você perceber.

**O que acontece se você só copiar os arquivos para o celular.** Ao abrir o `index.html` direto do celular, o endereço fica parecido com `file:///storage/...`. Isso não é `https`, então o navegador **bloqueia o microfone**. O mesmo vale para instalar o app na tela inicial e para o Google Drive, que também exigem endereço seguro.

**A solução gratuita.** Colocar os arquivos na internet em um endereço `https`. O **GitHub Pages** faz isso de graça: você envia os arquivos e ele devolve um endereço como `https://seu-usuario.github.io/ata-facil/`, já com cadeado.

**Isso expõe as atas?** Não. O endereço só entrega o *programa*. As atas, o áudio e a chave ficam **no celular** de quem usa. Só chegam ao Google o áudio e os dados enviados para a IA transcrever (seção 7) e, se o backup estiver ligado, os arquivos que vão para o Drive da pessoa.

**Para testar no computador.** O endereço `http://localhost` também conta como seguro. Dá para testar assim (seção 8), mas isso só funciona no próprio computador, não no celular.

## 3. Como colocar no ar (uma vez)

Você precisa de uma conta gratuita no [GitHub](https://github.com).

1. Crie um repositório **público** chamado `ata-facil`.
2. Em **Add file > Upload files**, envie os arquivos que estão **dentro** da pasta (o `index.html` precisa ficar na primeira tela do repositório, não dentro de uma subpasta). Clique em **Commit changes**.
3. Em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e salve.
4. Aguarde alguns minutos e abra `https://SEU-USUARIO.github.io/ata-facil/`.

**Se aparecer "There isn't a GitHub Pages site here" (404):**

- Abra a aba **Actions** e procure **pages build and deployment**. Amarelo é "em andamento", verde é "pronto" e vermelho é "falhou".
- Se a aba mostrar só modelos para escolher e nada rodou, edite qualquer arquivo (por exemplo, acrescente uma linha ao final do `README.md`) e confirme em **Commit changes**. Isso dispara a publicação.
- Recarregue a página com **Ctrl + Shift + R**.
- Não use nenhum botão **Configure** da aba Actions.

## 4. Configurar no celular (uma vez)

1. Abra o endereço no **Chrome** (Android) ou **Safari** (iPhone).
2. Adicione à tela inicial: no Chrome, menu **⋮ > Adicionar à tela inicial**. No iPhone, botão de compartilhar > **Adicionar à Tela de Início**.
3. Abra o app **pelo ícone** e toque em **Ajustes**.

### 4.1 Chave do Gemini (obrigatória)

É ela que permite ao app transcrever e redigir.

1. Acesse [aistudio.google.com/apikey](https://aistudio.google.com/apikey) com um Gmail.
2. Clique em **Create API key** e copie a chave. Não publique essa chave em lugar nenhum nem a mande em prints.
3. No app, em **Ajustes**, cole em **Chave da API do Google Gemini** e toque em **Salvar**.

A chave fica **só neste aparelho**. A faixa gratuita funciona sem cartão (veja os cuidados de privacidade na seção 7).

### 4.2 Backup no Google Drive (opcional)

Precisa ser feito uma vez, por quem publica o app.

1. Em [console.cloud.google.com](https://console.cloud.google.com), crie um projeto.
2. Em **APIs e serviços > Biblioteca**, ative a **Google Drive API**.
3. Em **Google Auth Platform**, configure o nome do app e o e-mail de contato, com público **Externo**. Em **Público-alvo**, publique o app, ou, se preferir deixar em teste, adicione os e-mails que vão usar em **Usuários de teste**.
4. Em **Clientes**, crie um cliente do tipo **Aplicativo da Web**. Em **Origens JavaScript autorizadas**, coloque somente `https://SEU-USUARIO.github.io` (sem `/ata-facil` e sem barra no final).
5. No app, em **Ajustes**, cole o **ID do cliente** (termina em `.apps.googleusercontent.com`), toque em **Escolher conta Gmail**, autorize e toque em **Salvar**.

Como funciona:

- Word, PDF e os dados da ata vão para a pasta **Ata Fácil** do Drive, quando a ata é gerada e a cada correção. O áudio vai junto se a opção for marcada.
- O app só enxerga os arquivos que ele mesmo criou (permissão `drive.file`), não o resto do Drive.
- O acesso do Google dura cerca de 1 hora. Quando aparecer **Backup pendente**, toque em **Salvar no Drive agora**.
- O envio acontece com o app aberto e com internet.
- **Restaurar atas do Drive** traz os textos de volta em um celular novo.

## 5. Uso em cada reunião

**Antes da assembleia, faça um ensaio** de uns 15 minutos, com 2 ou 3 pessoas e uma "votação" de mentira. Confira nomes, resultados e arquivos gerados.

No dia:

1. Celular **carregando**, no centro da mesa, **com a tela aberta**.
2. **Nova reunião**: preencha os dados e os **nomes completos** dos presentes e candidatos (evita erro de grafia).
3. Ative o **modo avião** (com Wi-Fi desligado) e o **Não perturbe**. A gravação funciona sem internet, e isso evita que uma ligação interrompa o áudio.
4. Avise os presentes de que a reunião será gravada e toque em **Começar a gravar**.
5. Peça que cada pessoa diga o nome ao falar e que os resultados das votações sejam ditos em voz alta.
6. No fim, toque em **Pausar**, religue a internet e toque em **Encerrar e gerar a ata**.
7. Resolva os pontos `[CONFERIR]`, leia tudo, baixe o Word ou o PDF, imprima e colha as assinaturas.

## 6. Limitações conhecidas

- A transcrição pode errar nomes, números, e quem falou. **Sempre leia a ata inteira antes de assinar.**
- Se o celular receber uma ligação, o microfone pode ser silenciado sem que o app perceba (o app avisa quando o celular o encerra, mas nem sempre isso acontece).
- O PDF usa a fonte Helvetica, de medidas iguais à da Arial. O Word usa Arial de verdade.
- Não há assinatura digital nem lista de presença com assinatura na tela.
- As atas ficam no aparelho. Limpar os dados do navegador as apaga, a menos que o backup no Drive esteja ligado.
- Se a ata for registrada em cartório, pergunte antes o que ele exige (livro ou folha solta, rubrica nas páginas etc.).
- Hoje cada pessoa precisa da própria chave do Gemini, o que limita o uso para quem não é técnico (veja o roteiro, seção 10).

## 7. Privacidade

- **Áudio e textos** são enviados ao Google (Gemini) para transcrição e redação.
- Na **faixa gratuita** do Gemini, o Google pode usar esse conteúdo para melhorar os produtos dele, inclusive com revisão humana. Na faixa **paga**, não. Em reuniões com dados pessoais, prefira a faixa paga ou **não dite CPF, RG, endereços ou dados de menores**: digite depois, na tela de edição (o que é digitado ali não vai ao Gemini).
- **Avise os presentes** de que a reunião será gravada.
- O app **não tem servidor próprio** e não coleta nada. Tudo fica no celular (IndexedDB), e no Drive da própria pessoa, se ela ligar o backup.
- Verifique as regras de proteção de dados (LGPD) da sua entidade antes de usar em reuniões com informações sensíveis.

## 8. Para quem quer desenvolver

O projeto é propositalmente simples: **HTML, CSS e JavaScript puros, sem etapa de compilação.**

```
index.html     telas e estilos
app.js         fluxo do app: gravação, IA, edição, exportação, ajustes
documento.js   geração do Word (.docx) e do PDF
drive.js       backup no Google Drive
sw.js          modo offline e instalação (PWA)
docx.js        biblioteca docx (terceiros)
jspdf.js       biblioteca jsPDF (terceiros)
```

Rodar no computador (precisa do Python):

```
cd ata-facil
python3 -m http.server 8000
```

Abra `http://localhost:8000`. O microfone funciona em `localhost`.

Pontos importantes do código:

- O áudio é gravado em trechos de 10 minutos e salvo a cada 5 segundos no IndexedDB.
- A transcrição acontece por trecho (o que já foi transcrito é guardado), e a redação da ata é uma segunda chamada.
- O prompt de redação está em `INSTRUCAO_ATA`, em `app.js`. Ele proíbe inventar informações e manda marcar `[CONFERIR]`.
- Ao mudar qualquer arquivo, aumente o número de `CACHE` em `sw.js`, para os celulares receberem a atualização.

## 9. Como contribuir

Contribuições são bem-vindas: correções, testes em celulares diferentes, modelos de ata, traduções e melhorias de acessibilidade.

1. Abra uma *issue* descrevendo o problema ou a ideia.
2. Faça um *fork*, crie uma branch e envie um *pull request* pequeno e focado.
3. Teste no celular (Android e iPhone, se possível) e informe o aparelho e o navegador.
4. **Nunca coloque chaves, IDs de cliente reais, áudios ou atas de verdade** no repositório, em *issues* ou em prints.

## 10. Roteiro (ideias para o futuro)

Para o app servir a qualquer pessoa, sem exigir conhecimento técnico, os próximos passos naturais são:

- [ ] **Remover a necessidade de chave própria:** um pequeno servidor intermediário guardaria a chave do Gemini e controlaria o uso por pessoa. Exige hospedagem, limites de uso e uma decisão sobre quem paga.
- [ ] **Login do Google já configurado** para todos, o que exige publicar e validar o app no Google Cloud.
- [ ] Modelos de ata por tipo de reunião (eleição de diretoria, ordinária, extraordinária, condomínio).
- [ ] Lista de presença com assinatura na tela e cálculo de quórum.
- [ ] Ata em blocos numerados (para o livro de atas) e cabeçalho/rodapé personalizados.
- [ ] Opção de transcrição no próprio aparelho, sem enviar áudio a terceiros.
- [ ] Alerta quando o microfone for silenciado ou a gravação parar.
- [ ] Testes automatizados e publicação automática.
- [ ] Versão para loja de aplicativos.

## 11. Licença e créditos

Código sob a licença **MIT** (arquivo `LICENSE`). Você pode usar, copiar, modificar e distribuir, mantendo o aviso de copyright.

Bibliotecas de terceiros incluídas, cada uma com a sua própria licença: [docx](https://github.com/dolanmiu/docx) (geração de Word) e [jsPDF](https://github.com/parallax/jsPDF) (geração de PDF).

Transcrição e redação feitas pela API Gemini, do Google.

**Aviso:** o Ata Fácil é um auxiliar de redação e é fornecido "como está", sem garantias. A responsabilidade pelo conteúdo e pela validade da ata é de quem a assina.
