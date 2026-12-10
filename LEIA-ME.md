# Ata Fácil

Grava a reunião, redige a ata em português do Brasil e gera Word e PDF.

## 1. Publicar (uma vez)
O microfone só funciona em endereço https, então abrir o arquivo direto no celular não serve.

1. No GitHub, crie um repositório chamado `ata-facil` (na sua conta pessoal, público).
2. Em **Add file > Upload files**, envie todos os arquivos desta pasta (não envie o .zip fechado).
3. Em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
4. Aguarde alguns minutos. O endereço será `https://SEU-USUARIO.github.io/ata-facil/`.

## 2. No celular da sua mãe (uma vez)
1. Abra o endereço no Chrome (Android) ou Safari (iPhone).
2. Menu do navegador > **Adicionar à tela inicial**.
3. Abra pelo ícone, toque em **Ajustes** e cole a chave criada em https://aistudio.google.com/apikey

Nunca coloque a chave nos arquivos do GitHub. Ela fica só no aparelho.

## Backup no Google Drive (configurar uma vez)
1. Em https://console.cloud.google.com crie um projeto.
2. Em **APIs e serviços > Biblioteca**, ative a **Google Drive API**.
3. Em **Google Auth Platform** (tela de consentimento), escolha público **Externo** e adicione o Gmail da sua mãe em **Usuários de teste** (ou publique o app).
4. Em **Clientes**, crie um cliente do tipo **Aplicativo da Web**. Em **Origens JavaScript autorizadas**, coloque `https://SEU-USUARIO.github.io` (sem `/ata-facil` e sem barra no final).
5. No app, em **Ajustes**, cole o ID do cliente, toque em **Escolher conta Gmail** e depois em **Salvar**.

Como funciona:
- A ata (Word, PDF e dados) vai para a pasta **Ata Fácil** do Drive quando é gerada e a cada correção. O áudio vai junto se a opção estiver marcada.
- O acesso do Google dura pouco (cerca de 1 hora). Depois disso aparece **Backup pendente**: toque em **Salvar no Drive agora**.
- O envio acontece com o app aberto e com internet.
- **Restaurar atas do Drive** traz os textos de volta em um celular novo (o áudio não volta para o app, mas fica na pasta).
- Alterar o arquivo direto no Drive não muda o texto no app, e a próxima correção no app substitui o arquivo.

## 3. Em cada reunião
1. **Nova reunião**: preencha os dados, principalmente os nomes completos.
2. **Começar a gravar**. Celular no centro da mesa, na tomada, tela aberta.
3. **Encerrar e gerar a ata** (precisa de internet; mantenha o app aberto).
4. Confira o texto, resolva os pontos **[CONFERIR]** e gere o Word ou o PDF.

Peça, no começo da reunião, que cada pessoa diga o nome, e que o resultado das votações seja falado em voz alta.

## Cuidados
- **Privacidade:** na faixa gratuita, o Google pode usar o áudio e os textos para melhorar os produtos, inclusive com revisão humana. Com faturamento ativado (pago), não usa para isso. Para assembleias com dados pessoais, prefira a faixa paga e avise os presentes.
- **Conferência:** a transcrição pode errar nomes, números e quem falou. Leia tudo antes de coletar assinaturas.
- **Cartório:** se a ata for registrada, pergunte antes o que exigem (livro ou folha solta, rubrica nas páginas, lista de presença). Evite que as assinaturas fiquem sozinhas em uma folha: ajuste margens ou texto.
- **Cópia:** sem o backup ligado, as atas ficam só no aparelho, e limpar os dados do navegador apaga tudo.
- **Compartilhar Word:** alguns celulares não permitem direto pelo app; o arquivo é baixado para você anexar.
- **PDF:** usa Helvetica, que tem as mesmas medidas da Arial (no Word é Arial mesmo).
