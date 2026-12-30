import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendContactMessage } from "@/lib/contact/actions";

const send = vi.hoisted(() => vi.fn());
const database = vi.hoisted(() => ({
  configured: true,
  error: null as Error | null,
  rows: new Map<string, number>(),
  calls: 0,
}));
const request = vi.hoisted(() => ({ ip: "203.0.113.10" }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(request.ip ? { "x-forwarded-for": request.ip } : {}),
}));
vi.mock("@/lib/db/client", () => ({
  get isDatabaseConfigured() {
    return database.configured;
  },
  // Imita a tabela `contact_limits`; o SQL em si é conferido em `limit.spec.ts`.
  getDatabase: () => async (strings: TemplateStringsArray, ipHash: string) => {
    database.calls += 1;
    if (database.error) throw database.error;
    const query = strings.join("?").trim();
    if (query.startsWith("insert")) {
      if ((database.rows.get(ipHash) ?? 0) > Date.now()) return [];
      database.rows.set(ipHash, Date.now() + 60 * 60 * 1000);
      return [{ ip_hash: ipHash }];
    }
    if (query.includes("where ip_hash")) database.rows.delete(ipHash);
    else database.rows.forEach((expires, key) => expires <= Date.now() && database.rows.delete(key));
    return [];
  },
}));

const success = { ok: true, message: "Mensagem enviada. Obrigado por escrever." };
const limited = {
  ok: false,
  message:
    "Você já enviou uma mensagem há menos de uma hora. Tente mais tarde ou escreva para gassantos.dev@gmail.com.",
};
const failure = {
  ok: false,
  message: "Não foi possível enviar a mensagem. Tente de novo ou escreva para gassantos.dev@gmail.com.",
};
const personal = ["Pessoa Fictícia", "visitante@exemplo.test", "Mensagem fictícia", "203.0.113.10"];

function submit(fields: Record<string, string> = {}) {
  const formData = new FormData();
  const values = {
    name: "Pessoa Fictícia",
    email: "visitante@exemplo.test",
    message: "Mensagem fictícia de teste",
    ...fields,
  };
  for (const [name, value] of Object.entries(values)) formData.set(name, value);
  return sendContactMessage({ ok: false, message: "" }, formData);
}

const sent = () => send.mock.calls[0][0] as Record<string, string>;

describe("envio da mensagem de contato", () => {
  let log: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.stubEnv("IP_HASH_SALT", "sal-ficticio");
    vi.stubEnv("RESEND_API_KEY", "chave-ficticia");
    vi.stubEnv("EMAIL_FROM", "site@exemplo.test");
    send.mockReset().mockResolvedValue({ data: { id: "email-1" }, error: null });
    Object.assign(database, { configured: true, error: null, calls: 0 });
    database.rows.clear();
    request.ip = "203.0.113.10";
    log = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    const logged = JSON.stringify(log.mock.calls);
    log.mockRestore();
    vi.useRealTimers();
    for (const value of personal) expect(logged).not.toContain(value);
  });

  describe("limite por IP", () => {
    it("recusa o segundo envio dentro de 1 hora e aceita depois do vencimento", async () => {
      vi.useFakeTimers({ toFake: ["Date"], now: new Date("2030-01-01T12:00:00Z") });
      expect(await submit()).toEqual(success);

      vi.setSystemTime(new Date("2030-01-01T12:59:59Z"));
      expect(await submit()).toEqual(limited);
      expect(send).toHaveBeenCalledTimes(1);

      vi.setSystemTime(new Date("2030-01-01T13:00:00Z"));
      expect(await submit()).toEqual(success);
      expect(send).toHaveBeenCalledTimes(2);
    });

    it("deixa passar um só de dois envios simultâneos", async () => {
      const results = await Promise.all([submit(), submit()]);

      expect(results).toEqual(expect.arrayContaining([success, limited]));
      expect(send).toHaveBeenCalledTimes(1);
    });

    it("guarda o hash, não o IP", async () => {
      await submit();

      expect([...database.rows.keys()]).toEqual([expect.stringMatching(/^[0-9a-f]{64}$/)]);
    });
  });

  describe("e-mail", () => {
    it("envia só texto, ao dono do site, com resposta para o visitante", async () => {
      expect(await submit({ option: "integracao", message: "  Linha 1\r\nLinha <2>  " })).toEqual(success);

      expect(send).toHaveBeenCalledTimes(1);
      expect(sent()).toEqual({
        from: "site@exemplo.test",
        to: "gassantos.dev@gmail.com",
        replyTo: "visitante@exemplo.test",
        subject: "Contato pelo site: Integração",
        text: "Nome: Pessoa Fictícia\nE-mail: visitante@exemplo.test\n\nLinha 1\nLinha <2>",
      });
    });

    it.each([
      ["", "Contato pelo site"],
      ["nao-sei", "Contato pelo site"],
      ["sistema", "Contato pelo site: Sistema sob medida"],
      ["painel", "Contato pelo site: Painel de gestão"],
      ["ia", "Contato pelo site: IA aplicada"],
    ])("monta o assunto pela opção '%s'", async (option, subject) => {
      await submit({ option });

      expect(sent().subject).toBe(subject);
    });

    it("aceita sem nome", async () => {
      expect(await submit({ name: "  " })).toEqual(success);

      expect(sent().text).toMatch(/^Nome: não informado\n/);
    });

    it("não deixa quebra de linha no nome criar linha nova", async () => {
      await submit({ name: "Pessoa\r\nBcc: outra@exemplo.test" });

      expect(sent().text).toMatch(/^Nome: Pessoa Bcc: outra@exemplo\.test\nE-mail:/);
      expect(sent().subject).toBe("Contato pelo site");
      expect(sent().to).toBe("gassantos.dev@gmail.com");
      expect(sent()).not.toHaveProperty("bcc");
    });
  });

  describe("falha no envio", () => {
    it.each([
      ["o Resend responde erro", () => send.mockResolvedValueOnce({ data: null, error: { message: "Mensagem fictícia" } })],
      ["o Resend lança", () => send.mockRejectedValueOnce(new Error("visitante@exemplo.test"))],
      ["o Resend não confirma", () => send.mockResolvedValueOnce({ data: null, error: null })],
    ])("desfaz a reserva quando %s", async (_name, fail) => {
      fail();

      expect(await submit()).toEqual(failure);
      expect(database.rows.size).toBe(0);
      expect(log.mock.calls).toEqual([["contact email failed"]]);
      expect(await submit()).toEqual(success);
    });

    it.each(["RESEND_API_KEY", "EMAIL_FROM"])("falha sem %s, sem gastar o limite", async (name) => {
      vi.stubEnv(name, "");

      expect(await submit()).toEqual(failure);
      expect(send).not.toHaveBeenCalled();
      expect(database.rows.size).toBe(0);
    });

    it("mantém a mensagem de falha quando nem a reserva pode ser desfeita", async () => {
      send.mockImplementation(async () => {
        database.error = new Error("visitante@exemplo.test");
        throw new Error("falha fictícia");
      });

      expect(await submit()).toEqual(failure);
    });
  });

  describe("recusas", () => {
    const readyText =
      "Olá, Gleydson. Quero conversar sobre IA aplicada. Hoje a tarefa que mais toma tempo é: ";

    it.each([
      ["mensagem curta", { message: "  curta    " }, "message", "Mensagem muito curta."],
      ["mensagem longa", { message: "a".repeat(3001) }, "message", "Mensagem muito longa."],
      ["texto pronto sem acréscimo", { option: "ia", message: readyText }, "message", "Conte um pouco sobre o que você precisa."],
      ["texto pronto com a opção desmarcada", { message: readyText }, "message", "Conte um pouco sobre o que você precisa."],
      ["e-mail ausente", { email: "" }, "email", "Informe um e-mail válido."],
      ["e-mail com quebra de linha", { email: "a@exemplo.test\r\nBcc: b@exemplo.test" }, "email", "Informe um e-mail válido."],
      ["dois destinatários", { email: "a@exemplo.test, b@exemplo.test" }, "email", "Informe um e-mail válido."],
      ["e-mail longo", { email: `${"a".repeat(250)}@exemplo.test` }, "email", "Informe um e-mail válido."],
      ["nome longo", { name: "a".repeat(81) }, "name", "Nome muito longo."],
      ["opção desconhecida", { option: "outra" }, "option", "Opção inválida."],
    ])("aponta o campo: %s", async (_name, fields, field, message) => {
      expect(await submit(fields)).toEqual({ ok: false, field, message });

      expect(database.calls).toBe(0);
      expect(send).not.toHaveBeenCalled();
    });

    it("finge sucesso no campo armadilha, sem reservar nem enviar", async () => {
      expect(await submit({ website: "https://robo.test" })).toEqual(success);

      expect(database.calls).toBe(0);
      expect(send).not.toHaveBeenCalled();
    });

    it.each([
      ["sem banco", () => (database.configured = false)],
      ["sem sal do hash", () => vi.stubEnv("IP_HASH_SALT", "")],
      ["sem IP", () => (request.ip = "")],
      ["com falha na consulta", () => (database.error = new Error("visitante@exemplo.test"))],
    ])("recusa %s, sem enviar", async (_name, arrange) => {
      arrange();

      expect(await submit()).toEqual(failure);
      expect(send).not.toHaveBeenCalled();
    });
  });
});
