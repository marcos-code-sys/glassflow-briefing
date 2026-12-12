# GlassFlow Pro: perguntas para o especialista

Formulário estático (HTML, CSS e JS puros) com 28 perguntas. As respostas são
enviadas por POST ao FormSubmit, que as repassa por e-mail.

## Estrutura

```
index.html        estrutura da página
css/styles.css    estilos (variáveis, tema claro/escuro, layout)
js/perguntas.js   dados: blocos e perguntas (edite aqui os textos)
js/app.js         lógica: renderização, rascunho, cópia .txt e envio
```

## Como publicar (GitHub Pages)

1. Suba o projeto para um repositório público.
2. Settings > Pages > Deploy from a branch > `main` / `(root)`.
3. Abra o link, envie um teste e ative o formulário pelo e-mail do FormSubmit.

## Como alterar

- Texto ou número de perguntas: `js/perguntas.js`.
- Cores e fontes: variáveis no topo de `css/styles.css`.
- E-mail de destino: atributo `action` do `<form>` em `index.html`.
