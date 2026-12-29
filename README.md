# Cartas ao Japão

Site para celular que monta vídeos verticais e artes com histórias bíblicas curtas em japonês, com tradução em português. Funciona sem IA e sem servidor: o vídeo é criado no próprio aparelho.

- `historias.js`: textos, versículos, legendas e frases prontas. Para acrescentar uma história, copie um bloco e mude os textos.
- `motor.js`: desenha os quadros e grava o MP4.
- `app.js`: botões e telas.
- `biblia.js`, `livros.js`, `biblia/`: escolha de versículo. Bíblia inteira em português (Bíblia Portuguesa Mundial) e japonês (Kougo-yaku), as duas em domínio público; `|` marca onde o japonês pode quebrar a linha.
- `musica/`: músicas originais (quadros AAC).
- `cena/`: cenas reais (Mixkit, Stock Video Free License).
- `img/`: pinturas em domínio público (The Met e Cleveland Museum of Art, CC0).

Versículos: Bíblia japonesa Kougo-yaku (1955). Letras: Shippori Mincho B1, Zen Kaku Gothic New e Atkinson Hyperlegible (licença OFL). Gravação do MP4: mp4-muxer (licença MIT).

## Aba Brasil

`brasil.html` cria vídeos e artes com as 28 crenças adventistas para o Instagram brasileiro. Os roteiros ficam em `brasil/conteudo.js`, o desenho dos vídeos em `brasil/estudio.js`, a tela em `brasil/app.js` e a pronúncia pronta em `brasil/fala.json`.

A voz roda no celular (`brasil/voz.worker.js`): Piper pt_BR (faber, cadu, jeff, dados CC0) e Kokoro-82M (Apache 2.0). A primeira vez baixa o modelo do Hugging Face e guarda no aparelho. Pronúncia: espeak-ng (GPL 3). Codificador de som: `brasil/aac.worker.js`, do pacote `@mediabunny/aac-encoder` (MPL 2.0, com FFmpeg LGPL 2.1).
