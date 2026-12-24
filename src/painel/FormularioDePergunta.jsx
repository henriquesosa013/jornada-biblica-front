import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { carregarLivros } from '../bible/bibleApi.js';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';
import { salvarPergunta } from './painelApi.js';

const NOVA = {
  question: '',
  answers: ['', '', '', ''],
  correctAnswer: null,
  level: 1,
  book: '',
  chapter: '',
  verseStart: '',
};
const NIVEIS = { 1: 'Fácil', 2: 'Médio', 3: 'Difícil' };

const inteiro = (valor, max) => {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= 1 && numero <= max;
};

/** O que falta, na ordem da tela. As mesmas regras da API, ditas antes de enviar. */
export function validarPergunta(p) {
  const respostas = p.answers.map((a) => a.trim().toLowerCase());
  if (p.question.trim() === '') return 'Escreva a pergunta.';
  if (respostas.some((a) => a === '')) return 'Preencha todas as alternativas.';
  if (new Set(respostas).size !== respostas.length) return 'Há alternativas repetidas.';
  if (p.correctAnswer === null) return 'Marque qual alternativa é a certa.';
  if (p.book === '') return 'Escolha o livro.';
  if (!inteiro(p.chapter, 150) || !inteiro(p.verseStart, 176)) {
    return 'Informe o capítulo e o versículo em números.';
  }
  return null;
}

/** Cria uma pergunta do quiz, ou corrige a que vier em `pergunta`. */
export default function FormularioDePergunta({ pergunta, onSalva, onCancelar }) {
  const { apiClient } = useServices();
  const { ocupada, falha, executar } = useAcao();
  const [valores, setValores] = useState(pergunta ?? NOVA);
  const [erro, setErro] = useState(null);
  const livros = useCarregar(
    useCallback((opcoes) => carregarLivros(apiClient, opcoes), [apiClient]),
  );
  const id = useId();
  const primeiroRef = useRef(null);
  useEffect(() => primeiroRef.current?.focus(), []);

  function mudar(campo, valor) {
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
    setErro(null);
  }
  const ao = (campo) => (event) => mudar(campo, event.target.value);

  async function enviar(event) {
    event.preventDefault();
    const encontrado = validarPergunta(valores);
    setErro(encontrado);
    if (encontrado) return;
    const result = await executar('salvar', () =>
      salvarPergunta(apiClient, pergunta?.id, {
        question: valores.question.trim(),
        answers: valores.answers.map((a) => a.trim()),
        correctAnswer: valores.correctAnswer,
        level: Number(valores.level),
        book: valores.book,
        chapter: Number(valores.chapter),
        verseStart: Number(valores.verseStart),
      }),
    );
    if (result.ok) await onSalva();
  }

  // O livro da pergunta entra na lista mesmo se a Bíblia não carregar ou usar outro nome.
  const opcoes = [...new Set([valores.book, ...(livros.dados ?? [])])].filter(Boolean);

  return (
    <Form noValidate onSubmit={enviar} data-testid="form-pergunta">
      <CampoDeFormulario
        label="Pergunta"
        name="question"
        rows={2}
        maxLength={500}
        value={valores.question}
        onChange={ao('question')}
        inputRef={primeiroRef}
        testId="campo-pergunta"
      />
      <fieldset className="mb-3">
        <legend className="form-label">Alternativas (marque a certa)</legend>
        {valores.answers.map((texto, i) => (
          // A ordem não muda: o índice é a identidade.
          <div key={i} className="alternativa">
            <input
              type="radio"
              name={`certa-${id}`}
              aria-label={`A alternativa ${i + 1} é a certa`}
              checked={valores.correctAnswer === i}
              onChange={() => mudar('correctAnswer', i)}
            />
            <Form.Control
              aria-label={`Alternativa ${i + 1}`}
              maxLength={500}
              value={texto}
              onChange={(event) =>
                mudar(
                  'answers',
                  valores.answers.map((a, j) => (j === i ? event.target.value : a)),
                )
              }
            />
          </div>
        ))}
      </fieldset>
      <Form.Group className="mb-3" controlId={`${id}-nivel`}>
        <Form.Label>Nível</Form.Label>
        <Form.Select value={valores.level} onChange={ao('level')}>
          {Object.entries(NIVEIS).map(([valor, nome]) => (
            <option key={valor} value={valor}>
              {nome}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
      <Form.Group className="mb-3" controlId={`${id}-livro`}>
        <Form.Label>Livro</Form.Label>
        <Form.Select value={valores.book} onChange={ao('book')}>
          <option value="">Escolha…</option>
          {opcoes.map((livro) => (
            <option key={livro}>{livro}</option>
          ))}
        </Form.Select>
      </Form.Group>
      <div className="lado-a-lado">
        <CampoDeFormulario
          label="Capítulo"
          name="chapter"
          inputMode="numeric"
          value={String(valores.chapter)}
          onChange={ao('chapter')}
        />
        <CampoDeFormulario
          label="Versículo"
          name="verseStart"
          inputMode="numeric"
          value={String(valores.verseStart)}
          onChange={ao('verseStart')}
        />
      </div>
      {erro ? <AvisoNaTela variant="error">{erro}</AvisoNaTela> : null}
      {falha ? (
        <AvisoNaTela variant="error">Não foi possível salvar. Tente de novo.</AvisoNaTela>
      ) : null}
      <div className="acoes">
        <Button type="submit" disabled={ocupada !== null} data-testid="salvar-pergunta">
          {ocupada ? 'Salvando…' : 'Salvar'}
        </Button>
        <Button type="button" variant="outline-secondary" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </Form>
  );
}
