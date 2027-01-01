# Alice no País das Terapias
**Pequenos passos. Grandes descobertas.** 
Projeto independente de demonstração institucional para Dra. Alice, psicóloga voltada ao público infantil. Coordenação: Cláudio Bomfim.

## Versão 2.0
A nova experiência inclui Universo de Descobertas, 16 temas educativos, 20 recursos, 15 combinações de trilhas por idade e tema, seis atividades lúdicas, espaço para famílias e escolas, painel de manutenção e estúdio ampliado.

## Como executar
Abra `index.html` diretamente no navegador ou sirva o diretório em qualquer hospedagem estática. Para desenvolvimento: `python3 -m http.server 8000` na raiz e abra http://localhost:8000. Sem dependências externas em produção, serviços pagos ou instalação obrigatória. Build: `npm run build`. Verificação: `npm run check`.
- `index.html`: site, informações, recursos, jardim interativo e fluxo de consulta simulado.
- `universo.html`: trilhas, temas, atividades, biblioteca e espaço escola-família.
- `admin.html`: painel de agenda, conteúdo, propostas, manutenção e checklist de lançamento com dados fictícios e alterações temporárias.
- `social.html`: estúdio de comunicação com formatos para feed, stories, banners e cartaz, paletas, textos editáveis e exportação PNG.
- `assets/`: estilos e módulos JS.
- `tests/`: verificações automatizadas.
- `docs/`: próximos passos e integração.

## Privacidade e lançamento
Esta é uma demonstração sem backend e sem tratamento de dados pessoais. Não é uma clínica em funcionamento, não agenda atendimento, não realiza diagnósticos e não possui autenticação de produção. Identificação profissional, CRP, localização, contato e modalidades precisam de confirmação e aprovação da Dra. Alice. Para ativação real: especificar requisitos, autenticação e autorização de servidor, proteção e governança de dados, política de privacidade, revisão ética e profissional, testes e aprovação. Não usar o painel para prontuários ou pacientes reais.

## GitHub / Lovable
Este repositório é a fonte do código. A criação via prompt foi impedida por saldo insuficiente. A interface do Lovable aceitou o ZIP, mas ao iniciar a importação abriu uma exigência de upgrade pago apesar de exibir “First import free”. O projeto Lovable não foi criado. Nenhum pagamento realizado. Consulte `docs/INTEGRACAO.md` para continuidade. Não afirmar integração nem publicação enquanto não verificadas.

## Evolução 3 — Ateliê e acessibilidade

- Ateliê educativo com 8 recursos originais, pesquisa, categorias, prévia e impressão em A4/salvar PDF.
- Preferências de leitura: ampliação de texto, contraste e redução de movimento, por sessão, sem dados pessoais.
- Cinco páginas públicas de demonstração. Conteúdo e materiais sujeitos à revisão profissional antes da operação.
- Build gera `robots.txt` de bloqueio à indexação e `.nojekyll` para publicação estática.

## Evolução 4 — identidade e sentimentos

- Dra. Alice Marques, CRP 01/29578, WhatsApp confirmado pelo coordenador e Instagram transcrito das capturas fornecidas.
- Apresentação e perspectiva editorial baseadas nas publicações fornecidas (17/11/2024 e 04/07/2025); não declarar especialização em neuropsicologia nem idade atual.
- Jardim de 22 emoções, sentimentos e experiências com 12 cores livres; nenhum registro de respostas ou diagnóstico.
- Proposta de personagem Lili gerada com referências visuais fornecidas; navegação educativa em todas as páginas, rotulada como provisória. Depende de aprovação da Dra. Alice para lançamento definitivo.
- Textos corridos justificados, títulos, botões e rótulos com alinhamento funcional.


## Evolução 5 — continuidade incremental

- Hero com retrato proveniente da publicação original, identificação profissional e acesso direto ao WhatsApp, Instagram, responsáveis e Lili.
- Lili: quatro histórias originais, leitura opcional por voz local em português (quando disponível), pausa/silêncio e ocultação reversível pelo painel de acessibilidade. Não envia texto nem grava áudio.
- Jardim: 22 experiências preservadas, 12 cores mais seletor livre; cor não vinculada a uma interpretação.
- Estúdio: 18 modelos e 9 formatos, contatos opcionais, legenda atualizável, exportação PNG preservada.
- Painel: calendário de pautas genéricas e exportação JSON, atalhos ao histórico GitHub; proposta de papéis sem segurança ou autenticação real.
- Conteúdos e personagem sujeitos à aprovação da Dra. Alice Marques. Nenhum serviço clínico, cobrança ou armazenamento de pacientes ativo.
- Testes: npm run check (estáticos + contratos de interação); npm run build; tests/browser-v5.cjs para homologação visual e funcional com Playwright.

## Evolução 6 — O jardim ganha vida

- Nova página `jardim.html`, integrada ao início, Universo e menu da Lili, sem retirar páginas anteriores.
- Jardim ilustrado com borboletas, brilhos suaves e quatro rotas de exploração. Movimento pode ser pausado e respeita as preferências de acessibilidade.
- Seis sementes interativas, oito cores básicas e cor livre; 27 combinações de histórias; seis expressões ilustrativas sem interpretação psicológica.
- Ateliê digital: desenho com toque/mouse, cinco carimbos, cores livres, tamanhos, fundos, desfazer, limpar com confirmação e PNG local. Sem armazenamento ou envio de respostas.
- A mascote usa a arte original da versão anterior, com movimento corporal suave; animação não altera o rosto da profissional nem oferece atendimento.
- Homologação: `npm run check`, `npm run build`, regressões `tests/smoke.cjs`, `tests/browser-v5.cjs` e nova bateria `tests/browser-v6.cjs`.

- Nova história autoral “Lili e a flor sem cor”, quatro quadrinhos de linha para colorir com caneta, borracha e preenchimento, ampliação por cena, cores livres, navegação por teclado, impressão e download da página completa com narrativa. Arte gerada com referência à mascote proposta. Teste complementar: `tests/comic-v6.cjs`.

## Evolução 7 — Autismo: O Jardim de Todos os Jeitos

- Página `autismo.html`, com destaque e menu no início, acesso via Universo, Neuropsicologia Infantil e Lili.
- Seis estações educativas: cartões de comunicação, rotina visual editável, cenário de preferências sensoriais, quatro histórias sociais da Lili, cartões de apoio e formas de brincar.
- Três materiais imprimíveis; modo tranquilo; sem sons automáticos, pontuação, diagnóstico, envio ou armazenamento de escolhas.
- Informação e links do Ministério da Saúde e OMS; conteúdos e proposta profissional sujeitos à revisão da Dra. Alice Marques. Não declara especialização em TEA.
- Build inclui a Neuropsicologia Infantil, seu redirecionamento legado e a nova página. Testes: `npm run check`, `npm run build`.
