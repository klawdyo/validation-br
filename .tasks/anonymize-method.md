# Método para ocultação parcial de valores sensíveis (LGPD / privacidade)

## Contexto

O contrato padrão de `mask()` na `validation-br` retorna o valor formatado/normalizado para exibição padrão (ex.: `000.000.000-00` para CPF, `fulano@exemplo.com` para Email).

Alterar `mask()` para ocultar partes do dado com `***` quebraria a compatibilidade com o contrato da biblioteca. Por isso, a ideia é criar no futuro um método dedicado na classe `Base` (implementado por cada documento) para exibir dados parcialmente ocultos — ideal para telas de confirmação, recuperação de senha, logs e conformidade com a LGPD.

## Sugestão de nome

- **Principal:** `anonymize()` — direto, expressivo e alinhado ao vocabulário da LGPD (anonimização/mascaramento de dados pessoais).
- **Alternativas:**
  - `redact()` — termo consagrado em segurança, auditoria e logs (Pino, OpenTelemetry).
  - `obfuscate()` — descreve bem a ofuscação parcial para exibição em UI.

## Exemplos de uso futuro

```ts
new Email('fulano@exemplo.com').anonymize();   // 'fu***o@exemplo.com'
new Email('a@b.com').anonymize();             // 'a***@b.com'
new CPF('12345678901').anonymize();           // '***.456.789-**'
new Phone('+5584999662587').anonymize();      // '+55 84 9****-2587'
```

## Escopo sugerido

1. Definir a assinatura padrão em `Base` (ex.: `anonymize(options?: ...): string`).
2. Implementar regras seguras por tipo de documento (`Email`, `CPF`, `CNPJ`, `Phone`, `PixKey`, `CNH`, etc.).
3. Permitir customização opcional do caractere de ocultação (padrão `'*'`).
4. Cobrir todos os documentos com testes unitários garantindo que nunca vaze o valor completo em entradas curtas.
