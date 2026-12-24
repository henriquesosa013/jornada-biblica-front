import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

// Endereço da API usado nos testes.
export const API = 'http://localhost:3000';

// Dados de exemplo da Bíblia (contrato 2). Os capítulos de Gênesis e os versículos de Gênesis 1
// vêm fora de ordem de propósito: a área precisa ordená-los (AC2.1.2, AC2.1.3).
export const BIBLE_BOOKS = ['Gênesis', 'Êxodo', '1 Samuel'];

export const BIBLE_CHAPTERS = {
  Gênesis: [3, 1, 2],
  Êxodo: [1, 2],
  '1 Samuel': [1, 2, 3],
};

export const BIBLE_VERSES = {
  'Gênesis|1': [
    { book: 'Gênesis', chapter: 1, versiculo: 2, texto: 'A terra era sem forma e vazia.' },
    {
      book: 'Gênesis',
      chapter: 1,
      versiculo: 1,
      texto: 'No princípio Deus criou os céus e a terra.',
    },
    { book: 'Gênesis', chapter: 1, versiculo: 3, texto: 'Disse Deus: Haja luz.' },
  ],
  'Gênesis|2': [
    { book: 'Gênesis', chapter: 2, versiculo: 1, texto: 'Assim foram acabados os céus.' },
  ],
  'Gênesis|3': [
    { book: 'Gênesis', chapter: 3, versiculo: 1, texto: 'Ora, a serpente era astuta.' },
  ],
  'Êxodo|1': [{ book: 'Êxodo', chapter: 1, versiculo: 1, texto: 'Estes são os nomes dos filhos.' }],
  '1 Samuel|1': [
    { book: '1 Samuel', chapter: 1, versiculo: 1, texto: 'Havia um homem de Ramataim.' },
  ],
};

// Dados de exemplo do quiz (contratos 1 e 3): as perguntas vêm sem a alternativa certa, como na API.
export const QUIZ_QUESTIONS = [
  {
    _id: 'q1',
    question: 'Quem construiu a arca?',
    answers: ['Moisés', 'Noé', 'Davi', 'Abraão'],
    book: 'Gênesis',
    chapter: 6,
  },
  {
    _id: 'q2',
    question: 'Quem enfrentou Golias?',
    answers: ['Davi', 'Saul', 'Samuel', 'Jônatas'],
    book: '1 Samuel',
    chapter: 17,
  },
  {
    _id: 'q3',
    question: 'Quem abriu o mar?',
    answers: ['Josué', 'Arão', 'Moisés', 'Elias'],
    book: 'Êxodo',
    chapter: 14,
  },
];

// Envio respondido como certo: a certa é a segunda alternativa ("Noé" na primeira pergunta).
export const QUIZ_ANSWER = { iscorrect: true, correctAnswer: 1 };

export const USER_PROFILE = { _id: 'u1', name: 'Ana', email: 'ana@exemplo.com', score: 12 };

// Ranking de exemplo: a pessoa logada (u1) empatada em segundo lugar.
export const RANKING = [
  { _id: 'u2', name: 'Beto', score: 20 },
  { _id: 'u1', name: 'Ana', score: 12 },
  { _id: 'u3', name: 'Carla', score: 12 },
  { _id: 'u4', name: 'Davi', score: 0 },
];

// Versículo do dia de exemplo (contrato 2). A página inicial o pede a cada visita.
export const VERSE_OF_DAY = {
  book: 'Salmos',
  chapter: 23,
  versiculo: 1,
  texto: 'O Senhor é o meu pastor; nada me faltará.',
};

// Respostas padrão da Bíblia (livro ou capítulo desconhecido devolve lista vazia, como a API), do
// versículo do dia e do quiz. Cada teste troca a resposta de uma rota com `server.use(...)`.
export const defaultHandlers = [
  http.get(`${API}/blocks`, () => HttpResponse.json([])),
  http.get(`${API}/notifications/unread`, () => HttpResponse.json({ total: 0 })),
  http.get(`${API}/questions`, () => HttpResponse.json(QUIZ_QUESTIONS)),
  http.post(`${API}/questions/answer`, () => HttpResponse.json(QUIZ_ANSWER)),
  http.get(`${API}/users/me`, () => HttpResponse.json(USER_PROFILE)),
  http.get(`${API}/ranking`, () => HttpResponse.json(RANKING)),
  http.get(`${API}/bible/verseday`, () => HttpResponse.json(VERSE_OF_DAY)),
  http.get(`${API}/bible/books`, () => HttpResponse.json(BIBLE_BOOKS)),
  http.get(`${API}/bible/chapters`, ({ request }) => {
    const book = new URL(request.url).searchParams.get('book');
    return HttpResponse.json(BIBLE_CHAPTERS[book] ?? []);
  }),
  http.get(`${API}/bible/verses`, ({ request }) => {
    const params = new URL(request.url).searchParams;
    const key = `${params.get('book')}|${params.get('chapter')}`;
    return HttpResponse.json(BIBLE_VERSES[key] ?? []);
  }),
];

// Servidor MSW único para todos os testes.
export const server = setupServer(...defaultHandlers);
