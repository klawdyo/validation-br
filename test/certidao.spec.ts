import { Certidao, CertidaoServico, CertidaoTipoLivro } from '../src/certidao';
import { InvalidChecksumException } from '../src/_exceptions/ValidationBRError';

describe('Certidao', () => {

    test('deve normalizar o valor no construtor', () => {
        // Gera um válido
        const fake = Certidao.generate();
        // Formata manualmente para testar a remoção
        const formatted = fake.value.replace(/^(\d{6})(\d{2})(\d{2})/, '$1.$2-$3-'); // formatação parcial

        const cert = new Certidao(formatted);
        expect(cert.value).not.toContain('.');
        expect(cert.value).not.toContain('-');
        expect(cert.value).toBe(fake.value);
    });

    test.each([
        '131128 01 55 2010 1 00014 192 0006001 00',
        '094003 01 55 2011 1 00110 002 0051917 43',
        '094003 01 55 2010 1 00109 151 0051816 26',
        '094300 01 55 2010 1 00020 112 0000120-87',
        '094946 01 55 2011 1 00241 196 0099147 54',
        '001234 01 55 2026 1 00567 078 0099999 92',
    ])('deve validar uma matrícula correta', (input) => {
        const data = new Certidao(input);
        expect(data.validate()).toBe(true);
    });

    test('deve lançar exceção para matrícula com DV errado', () => {
        // 32 dígitos, mas final 99 provavelmente inválido para este prefixo
        const invalid = '12345601552023100001001000000199';
        expect(() => new Certidao(invalid)).toThrow(InvalidChecksumException);
    });

    test('deve aplicar a máscara corretamente', () => {
        // Usar um válido para não lançar erro
        const fake = Certidao.generate();
        const v = fake.value;
        // Máscara: 000000 00 00 0000 0 00000 000 0000000 00
        //          012345 67 89 0123 4 56789 012 3456789 01
        const expected = `${v.substring(0, 6)} ${v.substring(6, 8)} ${v.substring(8, 10)} ${v.substring(10, 14)} ${v.substring(14, 15)} ${v.substring(15, 20)} ${v.substring(20, 23)} ${v.substring(23, 30)} ${v.substring(30, 32)}`;

        expect(fake.mask()).toBe(expected);
    });

    test('o método fake deve respeitar os parâmetros fornecidos', () => {
        const anoPretendido = 1995;
        const cert = Certidao.generate({
            ano: anoPretendido,
            servico: CertidaoServico.RegistroImoveis
        });

        expect(cert.value.substring(10, 14)).toBe('1995');
        expect(cert.value.substring(8, 10)).toBe(CertidaoServico.RegistroImoveis);
        expect(cert.validate()).toBe(true);
    });

    test('Gera um fake válido com parâmetros', () => {
        const fake = Certidao.generate({
            cns: '1234',
            acervo: '1',
            servico: CertidaoServico.RegistroCivilPessoasNaturais,
            ano: 2026,
            tipoLivro: CertidaoTipoLivro.Nascimento,
            livro: 567,
            folha: 78,
            termo: 99999
        })

        const checksum = Certidao.checksum(fake.value.substring(0, 30));

        expect(checksum).toBe('92');


    })

    test('deve retornar string pura no toString()', () => {
        const fake = Certidao.generate();
        expect(fake.toString()).toBe(fake.value);
    });

    test('checksum estático deve calcular corretamente', () => {
        // Teste direto do método estático
        const base30 = '123456015520231000010010000001';
        const dv = Certidao.checksum(base30);
        expect(dv.length).toBe(2);
        // Validar que o DV gerado cria um par válido
        const cert = new Certidao(base30 + dv);
        expect(cert.validate()).toBe(true);
    });

    test('checksum estático deve converter DV 10 para 1 (Módulo 97 pode gerar resto 10)', () => {
        // Base escolhida por força bruta: gera resto 10 tanto no cálculo do DV1 quanto do DV2
        const base30 = '967963821412733584748069235299';
        const dv = Certidao.checksum(base30);

        expect(dv).toBe('11');
        expect(new Certidao(base30 + dv).validate()).toBe(true);
    });

    test('checksum estático deve lançar erro para valor vazio', () => {
        expect(() => Certidao.checksum('')).toThrow();
    });

    test('checksum estático deve lançar erro quando a base não tiver 30 dígitos', () => {
        expect(() => Certidao.checksum('123')).toThrow();
        expect(() => Certidao.checksum('1'.repeat(31))).toThrow();
    });

    describe('redact', () => {
        test('Deve ocultar os dados da matrícula mantendo apenas o ano do registro', () => {
            const cert = new Certidao('131128 01 55 2010 1 00014 192 0006001 00');

            expect(cert.redact()).toBe('****** ** ** 2010 * ***** *** ******* **');
        });
    });

    describe('parse', () => {
        test('devolve as partes da matrícula', () => {
            const expected = {
                cns: '104539', acervo: '01', servico: '55', ano: '2013', tipoLivro: '1',
                livro: '00012', folha: '021', termo: '0000123', checksum: '21',
            };
            expect(new Certidao('104539 01 55 2013 1 00012 021 0000123 21').parse()).toEqual(expected);
            expect(Certidao.parse('10453901552013100012021000012321')).toEqual(expected);
        });

        test('devolve os dados usados na geração', () => {
            const parsed = Certidao.generate({ tipoLivro: CertidaoTipoLivro.Obito, ano: 1999, livro: 7 }).parse();
            expect(parsed.tipoLivro).toBe(CertidaoTipoLivro.Obito);
            expect(parsed.ano).toBe('1999');
            expect(parsed.livro).toBe('00007');
        });

        test('lança exceção para matrícula inválida', () => {
            expect(() => Certidao.parse('104539 01 55 2013 1 00012 021 0000123 22')).toThrow(InvalidChecksumException);
        });
    });
});
