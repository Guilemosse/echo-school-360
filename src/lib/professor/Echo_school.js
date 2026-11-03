const ementas = [
  {
    codigo: "MAT001",
    disciplina: "Matemática",
    professor: "Carlos Henrique Silva",
    turma: "1º Ano A",
    carga_horaria: 80,
    periodo_letivo: 2026,
    status: "Aprovada",
    ementa: "Estudo de operações algébricas, equações, funções e resolução de problemas cotidianos.",
    conteudos_programaticos: [
      "Expressões algébricas e operações",
      "Equações do primeiro e segundo grau",
      "Funções e gráficos",
      "Aplicações matemáticas no cotidiano"
    ]
  },
  {
    codigo: "POR002",
    disciplina: "Língua Portuguesa",
    professor: "Ana Paula Santos",
    turma: "1º Ano A",
    carga_horaria: 80,
    periodo_letivo: 2026,
    status: "Aprovada",
    ementa: "Desenvolvimento da leitura, interpretação textual, produção escrita e compreensão de regras gramaticais.",
    conteudos_programaticos: [
      "Interpretação de textos",
      "Classes gramaticais",
      "Produção textual e redação",
      "Literatura brasileira"
    ]
  },
  {
    codigo: "HIS003",
    disciplina: "História",
    professor: "Roberto Almeida",
    turma: "1º Ano B",
    carga_horaria: 60,
    periodo_letivo: 2026,
    status: "Pendente de validação",
    ementa: "Estudo dos principais acontecimentos históricos e das transformações políticas, econômicas, sociais e culturais.",
    conteudos_programaticos: [
      "Civilizações antigas",
      "Idade Média",
      "Renascimento cultural",
      "Formação das sociedades modernas"
    ]
  },
  {
    codigo: "BIO004",
    disciplina: "Biologia",
    professor: null,
    turma: "2º Ano A",
    carga_horaria: null,
    periodo_letivo: 2026,
    status: "Em análise",
    ementa: null,
    conteudos_programaticos: []
  },
  {
    codigo: "GEO005",
    disciplina: "Geografia",
    professor: null,
    turma: "2º Ano B",
    carga_horaria: null,
    periodo_letivo: 2026,
    status: "Incompleta",
    ementa: null,
    conteudos_programaticos: []
  }
];

const alertas = [
  {
    disciplina_codigo: "HIS003",
    prioridade: "Média",
    motivo: "Ementa pendente de validação"
  },
  {
    disciplina_codigo: "GEO005",
    prioridade: "Alta",
    motivo: "Ementa incompleta"
  },
  {
    disciplina_codigo: "BIO004",
    prioridade: "Baixa",
    motivo: "Ementa em análise"
  }
];

function buscarEmenta(codigo) {
  return ementas.find(item => item.codigo === codigo) ?? null;
}

function listarPendencias() {
  return ementas.filter(item => item.status !== "Aprovada");
}

function executarTestes() {
  console.log("=== EMENTAS DO ECHO SCHOOL ===");

  ementas.forEach(item => {
    console.log(`${item.codigo} | ${item.disciplina} | ${item.status}`);
  });

  console.log("\n=== PENDÊNCIAS ===");

  listarPendencias().forEach(item => {
    console.log(`${item.disciplina}: ${item.status}`);
  });

  console.log("\n=== ALERTAS ===");

  alertas.forEach(alerta => {
    console.log(`${alerta.disciplina_codigo}: ${alerta.prioridade} - ${alerta.motivo}`);
  });
}

if (typeof require !== "undefined" && require.main === module) {
  executarTestes();
}

if (typeof module !== "undefined") {
  module.exports = {
    ementas,
    alertas,
    buscarEmenta,
    listarPendencias,
    executarTestes
  };
}