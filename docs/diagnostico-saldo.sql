-- Diagnóstico de diferença no saldo. Só lê dados (nada é alterado).
-- Rode no Neon: painel do projeto → SQL Editor → cole tudo → Run.
-- Cada bloco abaixo é uma consulta; o Neon mostra o resultado de cada uma.

-- 1) Saldo de cada conta: saldo inicial + concluídos. "pendente" não entra no saldo.
SELECT a.name AS conta, a.type AS tipo, a.initial_balance AS saldo_inicial,
       COALESCE(SUM(t.amount) FILTER (WHERE t.status = 'completed'), 0) AS soma_concluidos,
       a.initial_balance + COALESCE(SUM(t.amount) FILTER (WHERE t.status = 'completed'), 0) AS saldo_no_app,
       COALESCE(SUM(t.amount) FILTER (WHERE t.status = 'pending'), 0) AS soma_a_confirmar
FROM accounts a
LEFT JOIN transactions t ON t.account_id = a.id
GROUP BY a.id
ORDER BY a.name;

-- 2) Possíveis lançamentos duplicados: mesma conta, mesma data e mesmo valor.
SELECT a.name AS conta, t.date AS data, t.amount AS valor, COUNT(*) AS vezes,
       STRING_AGG(t.description || ' [' || t.source || ']', ' | ') AS descricoes
FROM transactions t JOIN accounts a ON a.id = t.account_id
WHERE t.status <> 'cancelled'
GROUP BY a.name, t.date, t.amount
HAVING COUNT(*) > 1
ORDER BY t.date DESC;

-- 3) Lançamentos criados sozinhos pelo app (contas fixas e parcelas) já concluídos.
SELECT a.name AS conta, t.date AS data, t.amount AS valor, t.description AS descricao, t.source AS origem
FROM transactions t JOIN accounts a ON a.id = t.account_id
WHERE t.source IN ('recurring', 'installment') AND t.status = 'completed'
ORDER BY t.date DESC
LIMIT 50;

-- 4) Qualquer lançamento de exatamente R$ 3,55 (para mais ou para menos).
SELECT a.name AS conta, t.date AS data, t.amount AS valor, t.description AS descricao, t.status AS situacao, t.source AS origem
FROM transactions t JOIN accounts a ON a.id = t.account_id
WHERE ABS(t.amount) = 3.55;
