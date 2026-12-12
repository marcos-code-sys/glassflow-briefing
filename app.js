/**
 * app.js
 * ---------------------------------------------------------------------------
 * Lógica do questionário. Responsabilidades:
 *   1. Montar o formulário na tela a partir dos dados de perguntas.js
 *   2. Salvar um rascunho no navegador enquanto o especialista preenche
 *   3. Atualizar o contador de perguntas respondidas
 *   4. Gerar uma cópia .txt das respostas (backup)
 *   5. Conferir perguntas em branco antes do envio por POST (que abre em nova aba)
 *
 * O envio em si é feito pelo próprio navegador (atributo "action" do <form>):
 * este arquivo não faz requisições de rede.
 *
 * Tudo fica dentro de uma IIFE (função que se executa sozinha) para não
 * poluir o escopo global com variáveis soltas.
 * ---------------------------------------------------------------------------
 */
(function () {
  "use strict"; // modo estrito: transforma erros silenciosos em erros reais

  // ======================================================================
  // CONSTANTES
  // ======================================================================

  /** Chave do rascunho no localStorage. Mude o sufixo se alterar as perguntas. */
  const CHAVE_RASCUNHO = "glassflow-rascunho-v1";

  /** Total de perguntas numeradas (calculado a partir dos dados, não fixo). */
  const TOTAL_PERGUNTAS = BLOCOS.reduce((soma, bloco) => soma + bloco.itens.length, 0);

  /** Tempo (ms) que o botão "Enviar" fica bloqueado após o envio. */
  const TEMPO_BLOQUEIO_ENVIO_MS = 4000;

  /** Id do campo de observações gerais. */
  const ID_OBSERVACOES = "observacoes";

  // Referências aos elementos da página (buscadas uma única vez)
  const formulario = document.getElementById("formulario");
  const areaBlocos = document.getElementById("blocos");
  const textoProgresso = document.getElementById("progresso");
  const botaoBaixar = document.getElementById("btn-baixar");
  const botaoEnviar = document.getElementById("btn-enviar");
  const campoNext = document.getElementById("campo-next");

  /** Página de confirmação, na mesma pasta do index.html. */
  const PAGINA_OBRIGADO = "obrigado.html";

  // ======================================================================
  // UTILITÁRIOS
  // ======================================================================

  /**
   * Cria um elemento HTML de forma segura.
   * Usa textContent (e não innerHTML), então o texto nunca é interpretado
   * como HTML, o que evita injeção de código.
   *
   * @param {string} tag       Nome da tag, ex.: "div".
   * @param {Object} [atributos] Pares atributo/valor. "texto" vira textContent.
   * @param {Node[]} [filhos]  Elementos a anexar dentro do novo elemento.
   * @returns {HTMLElement}
   */
  function criarElemento(tag, atributos = {}, filhos = []) {
    const elemento = document.createElement(tag);
    for (const [nome, valor] of Object.entries(atributos)) {
      if (nome === "texto") {
        elemento.textContent = valor;
      } else {
        elemento.setAttribute(nome, valor);
      }
    }
    filhos.forEach((filho) => elemento.appendChild(filho));
    return elemento;
  }

  /** Converte 7 em "07" (usado nos rótulos do e-mail, para ordenar certo). */
  function doisDigitos(numero) {
    return String(numero).padStart(2, "0");
  }

  /** Todas as caixas de resposta numeradas (exclui observações gerais). */
  function obterRespostas() {
    return Array.from(formulario.querySelectorAll(".resposta[data-numero]"));
  }

  /** Todos os campos cujo conteúdo deve entrar no rascunho. */
  function obterCamposDoRascunho() {
    return Array.from(
      formulario.querySelectorAll(".resposta, input[name='Especialista'], input[type='email']")
    );
  }

  // ======================================================================
  // 1. RENDERIZAÇÃO
  // ======================================================================

  /**
   * Monta uma pergunta: enunciado (label) + caixa de resposta (textarea).
   * O <label for="..."> liga o texto ao campo: clicar no enunciado foca a caixa
   * e leitores de tela anunciam a pergunta ao entrar no campo.
   */
  function criarPergunta({ numero, texto }) {
    const id = `p${numero}`;

    const enunciado = criarElemento("label", { class: "pergunta__enunciado", for: id }, [
      criarElemento("span", { class: "pergunta__numero", texto: `${numero}.` }),
      document.createTextNode(texto),
    ]);

    const resposta = criarElemento("textarea", {
      id,
      class: "resposta",
      // Este "name" vira o rótulo da linha na tabela do e-mail: "P01 - Esses valores..."
      name: `P${doisDigitos(numero)} - ${texto.slice(0, 70)}`,
      "data-numero": String(numero),
      placeholder: "Resposta do especialista",
    });

    return criarElemento("div", { class: "pergunta" }, [enunciado, resposta]);
  }

  /** Monta um bloco numerado: título azul, faixa amarela (opcional) e perguntas. */
  function criarBloco(bloco) {
    const secao = criarElemento("section", { class: "bloco" }, [
      criarElemento("h2", { class: "bloco__titulo", texto: bloco.titulo }),
    ]);

    if (bloco.nota) {
      secao.appendChild(criarElemento("p", { class: "bloco__nota", texto: bloco.nota }));
    }
    bloco.itens.forEach((item) => secao.appendChild(criarPergunta(item)));

    return secao;
  }

  /** Monta o bloco final de observações gerais (sem número de pergunta). */
  function criarBlocoObservacoes() {
    const resposta = criarElemento("textarea", {
      id: ID_OBSERVACOES,
      class: "resposta resposta--ampla",
      name: "Observacoes gerais",
      placeholder: "Observações",
      "aria-label": "Observações gerais do especialista",
    });

    return criarElemento("section", { class: "bloco" }, [
      criarElemento("h2", { class: "bloco__titulo", texto: OBSERVACOES.titulo }),
      criarElemento("p", { class: "bloco__nota", texto: OBSERVACOES.nota }),
      criarElemento("div", { class: "pergunta" }, [resposta]),
    ]);
  }

  /**
   * Monta tudo de uma vez em um DocumentFragment e insere na página uma única
   * vez, o que é mais rápido que inserir elemento por elemento.
   */
  function renderizar() {
    const fragmento = document.createDocumentFragment();
    BLOCOS.forEach((bloco) => fragmento.appendChild(criarBloco(bloco)));
    fragmento.appendChild(criarBlocoObservacoes());
    areaBlocos.appendChild(fragmento);
  }

  // ======================================================================
  // 2. PROGRESSO
  // ======================================================================

  /** Conta as perguntas com texto e atualiza o contador da barra inferior. */
  function atualizarProgresso() {
    const respondidas = obterRespostas().filter((campo) => campo.value.trim() !== "").length;
    textoProgresso.textContent = `${respondidas} de ${TOTAL_PERGUNTAS} respondidas`;
  }

  // ======================================================================
  // 3. RASCUNHO (localStorage)
  // ======================================================================
  // Todo acesso ao localStorage fica em try/catch: ele pode estar bloqueado
  // (modo privado, política do navegador) e isso não deve quebrar o formulário.

  /** Salva o conteúdo atual dos campos. Chamado a cada digitação. */
  function salvarRascunho() {
    try {
      const dados = {};
      obterCamposDoRascunho().forEach((campo) => {
        dados[campo.id || campo.name] = campo.value;
      });
      localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(dados));
    } catch (erro) {
      /* sem rascunho: o formulário continua funcionando normalmente */
    }
    atualizarProgresso();
  }

  /** Restaura o rascunho salvo (se existir) ao abrir a página. */
  function carregarRascunho() {
    try {
      const dados = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO) || "{}");
      obterCamposDoRascunho().forEach((campo) => {
        const valor = dados[campo.id || campo.name];
        if (valor) campo.value = valor;
      });
    } catch (erro) {
      /* rascunho corrompido ou indisponível: ignora */
    }
    atualizarProgresso();
  }

  // ======================================================================
  // 4. CÓPIA EM .TXT
  // ======================================================================

  /** Monta o texto da cópia: cada pergunta seguida da resposta. */
  function montarTextoDaCopia() {
    const nome = formulario.elements["Especialista"].value.trim() || "-";
    const linhas = ["GlassFlow Pro: respostas do especialista", "", `Especialista: ${nome}`, ""];

    BLOCOS.forEach((bloco) => {
      linhas.push(bloco.titulo, "");
      bloco.itens.forEach(({ numero, texto }) => {
        const resposta = document.getElementById(`p${numero}`).value.trim();
        linhas.push(`${numero}. ${texto}`, `R: ${resposta || "(sem resposta)"}`, "");
      });
    });

    const observacoes = document.getElementById(ID_OBSERVACOES).value.trim();
    linhas.push("Observações gerais:", observacoes || "-");
    return linhas.join("\n");
  }

  /**
   * Gera o arquivo em memória (Blob) e dispara o download por um link temporário.
   * revokeObjectURL libera a memória depois do uso.
   */
  function baixarCopia() {
    const arquivo = new Blob([montarTextoDaCopia()], { type: "text/plain;charset=utf-8" });
    const endereco = URL.createObjectURL(arquivo);
    const link = criarElemento("a", { href: endereco, download: "glassflow-respostas.txt" });
    link.click();
    URL.revokeObjectURL(endereco);
  }

  // ======================================================================
  // 5. ENVIO
  // ======================================================================

  /**
   * Antes do envio: avisa sobre perguntas em branco.
   * Se a pessoa cancelar, preventDefault() interrompe o POST.
   * Se confirmar, o navegador envia o formulário normalmente.
   */
  function aoEnviar(evento) {
    const emBranco = obterRespostas().filter((campo) => campo.value.trim() === "").length;

    if (emBranco > 0) {
      const confirmou = window.confirm(
        `Ainda há ${emBranco} pergunta(s) sem resposta. Enviar assim mesmo?`
      );
      if (!confirmou) {
        evento.preventDefault();
        return;
      }
    }

    // O envio abre em outra aba (target="_blank"), então esta página NÃO recarrega.
    // Por isso o botão é bloqueado por alguns segundos (evita clique duplo) e depois
    // volta ao normal. O rascunho é mantido: se o envio falhar, nada se perde.
    botaoEnviar.disabled = true;
    botaoEnviar.textContent = "Enviado! Veja a nova aba";
    setTimeout(restaurarBotaoEnviar, TEMPO_BLOQUEIO_ENVIO_MS);
  }

  /** Devolve o botão ao estado inicial, permitindo um novo envio. */
  function restaurarBotaoEnviar() {
    botaoEnviar.disabled = false;
    botaoEnviar.textContent = "Enviar respostas";
  }

  // ======================================================================
  // INICIALIZAÇÃO
  // ======================================================================

  /**
   * Define o endereço da página de agradecimento no campo "_next".
   * new URL(relativo, base) monta o endereço absoluto a partir de onde o site está
   * (GitHub Pages, Netlify ou Live Server), sem precisar escrever o domínio no código.
   */
  function configurarPaginaDeRetorno() {
    campoNext.value = new URL(PAGINA_OBRIGADO, window.location.href).href;
  }

  function iniciar() {
    configurarPaginaDeRetorno();
    renderizar();
    carregarRascunho();

    // "input" dispara a cada digitação em qualquer campo do formulário
    // (delegação de eventos: um único ouvinte no <form> cobre todos os campos)
    formulario.addEventListener("input", salvarRascunho);
    formulario.addEventListener("submit", aoEnviar);
    botaoBaixar.addEventListener("click", baixarCopia);
  }

  iniciar();
})();
