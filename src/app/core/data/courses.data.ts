import { Course, Lesson, LessonType, QuizQuestion } from '../models/course.model';

function lesson(
  id: string,
  title: string,
  type: LessonType,
  durationMinutes: number,
  content: string[],
): Lesson {
  return { id, title, type, durationMinutes, content };
}

function question(
  id: string,
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string,
): QuizQuestion {
  const letters = ['a', 'b', 'c', 'd'];
  return {
    id,
    prompt,
    options: options.map((text, i) => ({ id: `${id}-${letters[i]}`, text })),
    correctOptionId: `${id}-${letters[correctIndex]}`,
    explanation,
  };
}

/** Catálogo fictício da plataforma Trilha Saber (dados locais, sem backend). */
export const COURSES: Course[] = [
  {
    id: 'angular-moderno',
    title: 'Angular Moderno com Signals',
    subtitle: 'Componentes standalone, Signals e o novo control flow na prática',
    description:
      'Aprenda a construir aplicações Angular atuais usando componentes standalone, Signals para estado reativo, o novo control flow (@if, @for) e rotas com carregamento sob demanda.',
    category: 'front-end',
    level: 'intermediario',
    workloadHours: 8,
    instructor: 'Marina Albuquerque',
    rating: 4.9,
    students: 3120,
    tags: ['Angular', 'TypeScript', 'Signals'],
    color: '#c3002f',
    modules: [
      {
        id: 'ng-m1',
        title: 'Fundamentos de Signals',
        lessons: [
          lesson('ng-l1', 'Por que Signals?', 'video', 12, [
            'Signals são valores reativos que notificam quem depende deles quando mudam.',
            'Com eles, o Angular sabe exatamente o que precisa ser atualizado na tela, sem depender de verificações globais.',
          ]),
          lesson('ng-l2', 'signal, computed e effect', 'texto', 18, [
            'signal() cria um valor gravável. Use set() para substituir e update() para derivar do valor anterior.',
            'computed() cria um valor derivado, somente leitura, recalculado de forma preguiçosa quando suas dependências mudam.',
            'effect() executa efeitos colaterais, como persistir dados no localStorage, sempre que os signals lidos mudam.',
          ]),
          lesson('ng-l3', 'Estado compartilhado em serviços', 'texto', 15, [
            'Um serviço com providedIn: "root" pode expor signals somente leitura com asReadonly().',
            'Os componentes leem o estado e chamam métodos do serviço para alterá-lo, mantendo um fluxo de dados previsível.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'ng-q1',
              'Qual função cria um valor derivado e somente leitura?',
              ['signal()', 'computed()', 'effect()', 'inject()'],
              1,
              'computed() deriva valores de outros signals e não pode ser alterado diretamente.',
            ),
            question(
              'ng-q2',
              'Qual método atualiza um signal a partir do valor anterior?',
              ['set()', 'mutate()', 'update()', 'next()'],
              2,
              'update() recebe uma função com o valor atual e retorna o novo valor.',
            ),
            question(
              'ng-q3',
              'Onde é mais adequado persistir dados no localStorage reagindo a mudanças?',
              ['Em um computed()', 'Em um effect()', 'No construtor do componente', 'No template'],
              1,
              'effect() existe justamente para efeitos colaterais disparados por mudanças de estado.',
            ),
          ],
        },
      },
      {
        id: 'ng-m2',
        title: 'Rotas e formulários',
        lessons: [
          lesson('ng-l4', 'Lazy loading com loadComponent', 'video', 14, [
            'Com loadComponent, cada página vira um chunk separado baixado apenas quando a rota é acessada.',
            'Isso reduz o bundle inicial e melhora o tempo de carregamento.',
          ]),
          lesson('ng-l5', 'Guards funcionais', 'texto', 16, [
            'Guards funcionais são funções simples que usam inject() para acessar serviços.',
            'Eles podem retornar true, false ou uma UrlTree para redirecionar o usuário.',
          ]),
          lesson('ng-l6', 'Formulários reativos tipados', 'texto', 20, [
            'FormGroup e FormControl tipados garantem segurança de tipos do formulário até o envio.',
            'Validators.required e validadores customizados mantêm as regras próximas do modelo.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'ng-q4',
              'O que um guard funcional pode retornar para redirecionar o usuário?',
              ['Um Observable<void>', 'Uma UrlTree', 'Um HttpResponse', 'Um FormGroup'],
              1,
              'Retornar uma UrlTree cancela a navegação atual e redireciona para a nova rota.',
            ),
            question(
              'ng-q5',
              'Qual a principal vantagem do lazy loading de rotas?',
              [
                'Deixa o código mais curto',
                'Dispensa testes',
                'Reduz o bundle inicial',
                'Aumenta a segurança',
              ],
              2,
              'Componentes carregados sob demanda saem do bundle inicial da aplicação.',
            ),
            question(
              'ng-q6',
              'Qual validador torna um campo obrigatório?',
              ['Validators.min', 'Validators.required', 'Validators.pattern', 'Validators.email'],
              1,
              'Validators.required invalida o controle quando o valor está vazio.',
            ),
          ],
        },
      },
    ],
  },
  {
    id: 'react-essencial',
    title: 'React Essencial',
    subtitle: 'Do primeiro componente aos hooks customizados',
    description:
      'Um curso direto ao ponto para quem quer dominar componentes, props, estado, efeitos e hooks customizados em React com TypeScript.',
    category: 'front-end',
    level: 'iniciante',
    workloadHours: 3,
    instructor: 'Rafael Nogueira',
    rating: 4.8,
    students: 5480,
    tags: ['React', 'Hooks', 'TypeScript'],
    color: '#0b7285',
    modules: [
      {
        id: 'rc-m1',
        title: 'Componentes e estado',
        lessons: [
          lesson('rc-l1', 'Pensando em componentes', 'video', 10, [
            'Divida a interface em partes pequenas, reutilizáveis e com uma única responsabilidade.',
          ]),
          lesson('rc-l2', 'useState na prática', 'texto', 15, [
            'useState retorna o valor atual e uma função para atualizá-lo.',
            'Atualizações baseadas no valor anterior devem usar a forma funcional: setCount(c => c + 1).',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'rc-q1',
              'Qual hook guarda estado local em um componente de função?',
              ['useEffect', 'useState', 'useMemo', 'useRef'],
              1,
              'useState é o hook básico para estado local.',
            ),
            question(
              'rc-q2',
              'Como atualizar o estado com base no valor anterior?',
              [
                'setCount(count++)',
                'count = count + 1',
                'setCount(c => c + 1)',
                'this.setState()',
              ],
              2,
              'A forma funcional garante que você use o valor mais recente.',
            ),
          ],
        },
      },
      {
        id: 'rc-m2',
        title: 'Efeitos e hooks customizados',
        lessons: [
          lesson('rc-l3', 'useEffect sem mistérios', 'texto', 18, [
            'useEffect sincroniza o componente com sistemas externos, como APIs e timers.',
            'Sempre declare as dependências e retorne uma função de limpeza quando necessário.',
          ]),
          lesson('rc-l4', 'Criando hooks customizados', 'video', 16, [
            'Hooks customizados extraem lógica reutilizável e começam com o prefixo "use".',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'rc-q3',
              'Hooks customizados devem começar com qual prefixo?',
              ['get', 'use', 'hook', 'with'],
              1,
              'O prefixo "use" permite que as regras dos hooks sejam verificadas.',
            ),
            question(
              'rc-q4',
              'Para que serve a função retornada por um useEffect?',
              ['Renderizar JSX', 'Fazer a limpeza do efeito', 'Criar estado', 'Memorizar valores'],
              1,
              'A função de limpeza roda antes do próximo efeito e na desmontagem.',
            ),
          ],
        },
      },
    ],
  },
  {
    id: 'react-native-apps',
    title: 'Apps com React Native',
    subtitle: 'Crie e publique aplicativos para Android e iOS',
    description:
      'Construa aplicativos móveis multiplataforma com React Native, navegação, listas performáticas e boas práticas de publicação nas lojas.',
    category: 'mobile',
    level: 'intermediario',
    workloadHours: 12,
    instructor: 'Camila Teixeira',
    rating: 4.7,
    students: 2210,
    tags: ['React Native', 'Mobile', 'Expo'],
    color: '#5f3dc4',
    modules: [
      {
        id: 'rn-m1',
        title: 'Primeiros passos',
        lessons: [
          lesson('rn-l1', 'Ambiente com Expo', 'video', 20, [
            'O Expo simplifica a configuração e permite testar o app no celular via QR code.',
          ]),
          lesson('rn-l2', 'Layout com Flexbox', 'texto', 22, [
            'No React Native, o Flexbox usa flexDirection: "column" por padrão.',
            'Use StyleSheet.create para organizar estilos e ganhar validação.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'rn-q1',
              'Qual é o flexDirection padrão no React Native?',
              ['row', 'column', 'row-reverse', 'wrap'],
              1,
              'Diferente da web, o padrão no React Native é column.',
            ),
            question(
              'rn-q2',
              'Qual ferramenta facilita testar o app no celular com QR code?',
              ['Webpack', 'Expo', 'Babel', 'Jest'],
              1,
              'O Expo Go lê o QR code e abre o app em desenvolvimento.',
            ),
          ],
        },
      },
      {
        id: 'rn-m2',
        title: 'Listas e navegação',
        lessons: [
          lesson('rn-l3', 'FlatList performática', 'texto', 18, [
            'FlatList renderiza apenas os itens visíveis, economizando memória.',
            'Sempre informe keyExtractor para chaves estáveis.',
          ]),
          lesson('rn-l4', 'Navegação em pilha e abas', 'video', 25, [
            'O React Navigation oferece navegadores em pilha (stack) e abas (tabs).',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'rn-q3',
              'Por que preferir FlatList a um map dentro de ScrollView em listas longas?',
              [
                'Porque tem mais cores',
                'Porque renderiza só os itens visíveis',
                'Porque dispensa keys',
                'Porque é obrigatória',
              ],
              1,
              'A virtualização da FlatList evita renderizar itens fora da tela.',
            ),
            question(
              'rn-q4',
              'Qual biblioteca é a mais usada para navegação em React Native?',
              ['React Router DOM', 'React Navigation', 'Angular Router', 'Next.js'],
              1,
              'React Navigation é o padrão da comunidade para apps React Native.',
            ),
          ],
        },
      },
    ],
  },
  {
    id: 'typescript-pro',
    title: 'TypeScript Profissional',
    subtitle: 'Tipos avançados, generics e utilitários',
    description:
      'Vá além do básico: generics, tipos condicionais, mapped types, narrowing e utilitários para escrever código seguro e expressivo.',
    category: 'front-end',
    level: 'avancado',
    workloadHours: 6,
    instructor: 'Marina Albuquerque',
    rating: 4.9,
    students: 1890,
    tags: ['TypeScript', 'Generics'],
    color: '#1864ab',
    modules: [
      {
        id: 'ts-m1',
        title: 'Generics e narrowing',
        lessons: [
          lesson('ts-l1', 'Generics do jeito certo', 'texto', 20, [
            'Generics permitem escrever funções e tipos reutilizáveis mantendo a segurança de tipos.',
            'Use restrições com extends para limitar os tipos aceitos.',
          ]),
          lesson('ts-l2', 'Narrowing e type guards', 'video', 15, [
            'typeof, instanceof, in e funções com "x is T" estreitam tipos dentro de blocos.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'ts-q1',
              'Como restringir um generic para objetos com a propriedade id?',
              ['<T = { id }>', '<T extends { id: string }>', '<T implements id>', '<T as id>'],
              1,
              'extends define uma restrição que o tipo genérico precisa satisfazer.',
            ),
            question(
              'ts-q2',
              'Qual assinatura caracteriza um type guard customizado?',
              ['(x): boolean', '(x): x is Pessoa', '(x): never', '(x): unknown'],
              1,
              'O retorno "x is Tipo" informa ao compilador o estreitamento.',
            ),
          ],
        },
      },
      {
        id: 'ts-m2',
        title: 'Tipos utilitários',
        lessons: [
          lesson('ts-l3', 'Partial, Pick e Omit', 'texto', 14, [
            'Partial<T> torna todas as propriedades opcionais; Pick e Omit selecionam ou removem chaves.',
          ]),
          lesson('ts-l4', 'Mapped e conditional types', 'texto', 22, [
            'Mapped types percorrem chaves com [K in keyof T]; tipos condicionais usam T extends U ? X : Y.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'ts-q3',
              'Qual utilitário torna todas as propriedades opcionais?',
              ['Required<T>', 'Readonly<T>', 'Partial<T>', 'Record<K, T>'],
              2,
              'Partial<T> adiciona ? a cada propriedade.',
            ),
            question(
              'ts-q4',
              'Qual sintaxe representa um tipo condicional?',
              ['T ? X : Y', 'T extends U ? X : Y', 'if (T) X else Y', 'T || U'],
              1,
              'Tipos condicionais sempre usam a forma T extends U ? X : Y.',
            ),
          ],
        },
      },
    ],
  },
  {
    id: 'ux-acessibilidade',
    title: 'Acessibilidade na Web',
    subtitle: 'Interfaces inclusivas com WCAG e ARIA',
    description:
      'Entenda as diretrizes WCAG, navegação por teclado, leitores de tela e o uso correto de ARIA para criar produtos digitais para todas as pessoas.',
    category: 'design',
    level: 'iniciante',
    workloadHours: 4,
    instructor: 'Beatriz Santana',
    rating: 4.8,
    students: 2760,
    tags: ['Acessibilidade', 'WCAG', 'ARIA'],
    color: '#2b8a3e',
    modules: [
      {
        id: 'a11y-m1',
        title: 'Princípios e teclado',
        lessons: [
          lesson('a11y-l1', 'Os quatro princípios da WCAG', 'video', 12, [
            'Perceptível, operável, compreensível e robusto: a base de qualquer interface acessível.',
          ]),
          lesson('a11y-l2', 'Navegação por teclado e foco', 'texto', 16, [
            'Todo elemento interativo precisa ser alcançável com Tab e ter foco visível.',
            'Ao trocar de página em SPAs, mova o foco para o título principal.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'a11y-q1',
              'Quantos são os princípios da WCAG?',
              ['Dois', 'Três', 'Quatro', 'Cinco'],
              2,
              'Perceptível, operável, compreensível e robusto.',
            ),
            question(
              'a11y-q2',
              'O que fazer com o foco ao navegar entre páginas de uma SPA?',
              [
                'Remover o foco',
                'Mover o foco para o título principal',
                'Focar o rodapé',
                'Nada',
              ],
              1,
              'Mover o foco anuncia a nova página para quem usa leitor de tela.',
            ),
          ],
        },
      },
      {
        id: 'a11y-m2',
        title: 'ARIA e leitores de tela',
        lessons: [
          lesson('a11y-l3', 'A primeira regra da ARIA', 'texto', 10, [
            'Prefira elementos HTML nativos; use ARIA apenas quando não houver alternativa semântica.',
          ]),
          lesson('a11y-l4', 'Regiões live e feedback', 'video', 14, [
            'aria-live="polite" anuncia mudanças dinâmicas sem interromper o usuário.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'a11y-q3',
              'Qual é a primeira regra da ARIA?',
              [
                'Usar ARIA em todo elemento',
                'Preferir HTML nativo quando possível',
                'Nunca usar botões',
                'Usar apenas divs',
              ],
              1,
              'Elementos nativos já trazem semântica e comportamento de teclado.',
            ),
            question(
              'a11y-q4',
              'Qual atributo anuncia mudanças sem interromper o usuário?',
              ['aria-hidden="true"', 'aria-live="polite"', 'role="presentation"', 'tabindex="-1"'],
              1,
              'aria-live="polite" espera uma pausa para anunciar a mudança.',
            ),
          ],
        },
      },
    ],
  },
  {
    id: 'node-apis',
    title: 'APIs REST com Node.js',
    subtitle: 'Express, validação e boas práticas',
    description:
      'Construa APIs REST com Node.js e Express, aprendendo rotas, middlewares, validação de dados, tratamento de erros e testes.',
    category: 'back-end',
    level: 'intermediario',
    workloadHours: 10,
    instructor: 'Diego Martins',
    rating: 4.6,
    students: 1540,
    tags: ['Node.js', 'Express', 'REST'],
    color: '#e67700',
    modules: [
      {
        id: 'nd-m1',
        title: 'Rotas e middlewares',
        lessons: [
          lesson('nd-l1', 'Verbos HTTP e recursos', 'texto', 15, [
            'GET lê, POST cria, PUT/PATCH atualizam e DELETE remove recursos.',
          ]),
          lesson('nd-l2', 'Middlewares no Express', 'video', 18, [
            'Middlewares recebem req, res e next e formam uma cadeia de processamento.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'nd-q1',
              'Qual verbo HTTP é usado para criar um recurso?',
              ['GET', 'POST', 'DELETE', 'HEAD'],
              1,
              'POST envia dados para criar um novo recurso.',
            ),
            question(
              'nd-q2',
              'Qual função passa a requisição ao próximo middleware?',
              ['done()', 'next()', 'continue()', 'pass()'],
              1,
              'Chamar next() segue para o próximo middleware da cadeia.',
            ),
          ],
        },
      },
      {
        id: 'nd-m2',
        title: 'Validação e erros',
        lessons: [
          lesson('nd-l3', 'Validando entradas', 'texto', 20, [
            'Valide o corpo das requisições na borda da aplicação e responda 400 para dados inválidos.',
          ]),
          lesson('nd-l4', 'Tratamento centralizado de erros', 'texto', 16, [
            'Um middleware de erro com quatro parâmetros centraliza respostas e logs.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'nd-q3',
              'Qual status HTTP indica dados de entrada inválidos?',
              ['200', '301', '400', '500'],
              2,
              '400 Bad Request sinaliza erro do cliente na requisição.',
            ),
            question(
              'nd-q4',
              'Quantos parâmetros tem um middleware de erro no Express?',
              ['Dois', 'Três', 'Quatro', 'Cinco'],
              2,
              'A assinatura é (err, req, res, next).',
            ),
          ],
        },
      },
    ],
  },
  {
    id: 'ia-para-devs',
    title: 'IA Generativa para Devs',
    subtitle: 'Prompts, agentes e integração com aplicações',
    description:
      'Aprenda a usar modelos de linguagem no dia a dia de desenvolvimento: engenharia de prompts, agentes de código, validação de respostas e integração em produtos.',
    category: 'dados-ia',
    level: 'iniciante',
    workloadHours: 5,
    instructor: 'Lucas Ferreira',
    rating: 4.9,
    students: 6930,
    tags: ['IA', 'Prompts', 'LLM'],
    color: '#862e9c',
    modules: [
      {
        id: 'ia-m1',
        title: 'Engenharia de prompts',
        lessons: [
          lesson('ia-l1', 'Anatomia de um bom prompt', 'video', 14, [
            'Contexto, tarefa, formato de saída e exemplos tornam as respostas mais previsíveis.',
          ]),
          lesson('ia-l2', 'Few-shot e cadeia de raciocínio', 'texto', 16, [
            'Exemplos no prompt (few-shot) mostram ao modelo o padrão esperado.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'ia-q1',
              'O que caracteriza a técnica few-shot?',
              [
                'Não dar contexto',
                'Incluir exemplos no prompt',
                'Usar só uma palavra',
                'Treinar um modelo do zero',
              ],
              1,
              'Few-shot fornece alguns exemplos do resultado esperado.',
            ),
            question(
              'ia-q2',
              'Qual elemento ajuda a padronizar a resposta do modelo?',
              ['Formato de saída explícito', 'Prompt vazio', 'Emojis', 'Texto em caixa alta'],
              0,
              'Pedir um formato (lista, JSON, tabela) torna a saída previsível.',
            ),
          ],
        },
      },
      {
        id: 'ia-m2',
        title: 'Agentes no desenvolvimento',
        lessons: [
          lesson('ia-l3', 'Agentes de código', 'video', 18, [
            'Agentes executam tarefas em etapas: planejam, editam arquivos, rodam testes e corrigem erros.',
          ]),
          lesson('ia-l4', 'Validando o que a IA produz', 'texto', 12, [
            'Revise o código gerado, rode testes automatizados e nunca envie segredos nos prompts.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'ia-q3',
              'Qual é a melhor forma de validar código gerado por IA?',
              [
                'Confiar sem revisar',
                'Revisar e rodar testes automatizados',
                'Apagar os testes',
                'Publicar direto',
              ],
              1,
              'Revisão humana e testes garantem qualidade e segurança.',
            ),
            question(
              'ia-q4',
              'O que nunca deve ser incluído em um prompt?',
              ['Exemplos', 'Contexto do problema', 'Senhas e chaves de API', 'Formato de saída'],
              2,
              'Segredos em prompts podem vazar e comprometer sistemas.',
            ),
          ],
        },
      },
    ],
  },
  {
    id: 'carreira-front',
    title: 'Carreira Front-end',
    subtitle: 'Portfólio, entrevistas técnicas e crescimento profissional',
    description:
      'Planeje sua evolução na carreira de front-end: monte um portfólio relevante, prepare-se para entrevistas técnicas e desenvolva habilidades de comunicação.',
    category: 'carreira',
    level: 'iniciante',
    workloadHours: 2,
    instructor: 'Fernanda Ribeiro',
    rating: 4.7,
    students: 4120,
    tags: ['Carreira', 'Portfólio', 'Entrevistas'],
    color: '#d6336c',
    modules: [
      {
        id: 'cr-m1',
        title: 'Portfólio e entrevistas',
        lessons: [
          lesson('cr-l1', 'Um portfólio que gera entrevistas', 'video', 12, [
            'Projetos com README claro, testes e deploy mostram maturidade técnica.',
          ]),
          lesson('cr-l2', 'Preparando a entrevista técnica', 'texto', 15, [
            'Pense em voz alta, faça perguntas e explique trade-offs das suas decisões.',
          ]),
        ],
        quiz: {
          passingScore: 70,
          questions: [
            question(
              'cr-q1',
              'O que torna um projeto de portfólio mais convincente?',
              [
                'Código sem README',
                'README claro, testes e deploy',
                'Muitos arquivos',
                'Nome criativo apenas',
              ],
              1,
              'Documentação, testes e deploy demonstram cuidado profissional.',
            ),
            question(
              'cr-q2',
              'Durante a entrevista técnica, é recomendado:',
              [
                'Ficar em silêncio',
                'Pensar em voz alta e explicar trade-offs',
                'Responder sem ler o enunciado',
                'Evitar perguntas',
              ],
              1,
              'Explicar o raciocínio mostra como você resolve problemas.',
            ),
          ],
        },
      },
    ],
  },
];
