# Task #271 — Registro de falsos positivos e falsos negativos observados

## Situação do registro

Foi adicionada à Central de Diagnóstico uma interface para registrar casos revisados. O tipo é derivado da divergência entre resultado esperado e alerta observado:

- **Falso positivo:** a referência revisada indica sem risco, mas foi emitido alerta.
- **Falso negativo:** a referência revisada indica risco, mas não houve alerta.

Cada registro exige data, referência técnica anonimizada, referência da avaliação, justificativa de evidência e confirmação de revisão humana. O formulário avisa para não incluir nomes, matrículas, documentos, contatos ou outros dados pessoais.

## Ocorrências reais

**Nenhuma ocorrência real foi fornecida ou registrada durante esta implementação.** O armazenamento começa vazio; casos sintéticos usados nos testes de qualidade não são importados para o registro nem contados como observações.

Não foram inventados exemplos para preencher a métrica. Quando a equipe tiver observações verificáveis, poderá registrá-las na Central de Diagnóstico e exportar o arquivo JSON para consolidação no documento oficial.

## Persistência e validação

Os registros são guardados no `localStorage` do navegador em que forem incluídos, validados ao carregar/salvar e exportáveis em JSON. Esse armazenamento é local ao dispositivo; a equipe deve transferir os resultados ao documento compartilhado conforme seu processo. Referências e evidências devem permanecer anonimizadas.

Oito testes cobrem classificação FP/FN, exigência de divergência e revisão humana, validação de referência/data/evidência, armazenamento vazio inicial, persistência e rejeição de dados corrompidos. A suíte integrada reportou 51 testes aprovados.

> O Google Doc indicado na task não foi editado nesta sessão. Este relatório local está pronto para transcrição.
