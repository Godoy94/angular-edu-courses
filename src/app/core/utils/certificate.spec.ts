import { certificateCode } from './certificate';

describe('certificateCode', () => {
  it('é determinístico e segue o formato TS-XXXX-XXXX', () => {
    const a = certificateCode('react-essencial', '2026-12-12T10:00:00.000Z', 'Gustavo');
    expect(a).toMatch(/^TS-[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(certificateCode('react-essencial', '2026-12-12T10:00:00.000Z', ' gustavo ')).toBe(a);
  });

  it('muda quando curso, data ou nome mudam', () => {
    const base = certificateCode('a', '2026-01-01', 'Ana');
    expect(certificateCode('b', '2026-01-01', 'Ana')).not.toBe(base);
    expect(certificateCode('a', '2026-01-02', 'Ana')).not.toBe(base);
    expect(certificateCode('a', '2026-01-01', 'Bia')).not.toBe(base);
  });
});
