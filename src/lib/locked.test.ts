// @vitest-environment node
import { loadLocked, openCase, openPayload, seal, sealPayload, unseal } from './locked';

const text = (s: string) => new TextEncoder().encode(s);

describe('password-protected case content', () => {
  it('opens with the right password and hides the text without it', async () => {
    const { sealed } = await sealPayload('right', text('At-Risk Sites'));
    expect(Buffer.from(sealed).toString('latin1')).not.toContain('At-Risk');
    expect(new TextDecoder().decode((await openPayload('right', sealed)).data)).toBe('At-Risk Sites');
  });

  it('rejects a wrong password', async () => {
    const { sealed } = await sealPayload('right', text('secret'));
    await expect(openPayload('wrong', sealed)).rejects.toThrow();
  });

  it('seals images under the same key, each differently', async () => {
    const { key } = await sealPayload('right', text('{}'));
    const a = await seal(key, text('image')), b = await seal(key, text('image'));
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(false);
    expect(new TextDecoder().decode(await unseal(key, a))).toBe('image');
  });

  it('opens a whole case: the text, and each image as a URL', async () => {
    const content = { problem: 'p', outcome: 'o', cover: { src: '/c/cover.lock', w: 2, h: 1 },
      body: [{ type: 'p', text: 'hello' }, { type: 'img', src: '/c/01.lock', alt: 'a', w: 2, h: 1 }] };
    const { key, sealed } = await sealPayload('right', text(JSON.stringify(content)));
    const files: Record<string, Uint8Array> = { '/c/en.lock': sealed, '/c/cover.lock': await seal(key, text('COVER')), '/c/01.lock': await seal(key, text('ONE')) };
    const load = async (src: string) => files[src];
    const toUrl = (b: Uint8Array) => 'blob:' + new TextDecoder().decode(b);
    const open = await openCase('right', '/c/en.lock', load, toUrl);
    expect(open.problem).toBe('p');
    expect(open.cover.src).toBe('blob:COVER');
    expect(open.body).toEqual([{ type: 'p', text: 'hello' }, { type: 'img', src: 'blob:ONE', alt: 'a', w: 2, h: 1 }]);
    await expect(openCase('wrong', '/c/en.lock', load, toUrl)).rejects.toThrow();
  });

  it('never reads an encrypted file from the browser cache without checking: a re-encrypted case has a new key', async () => {
    const fetchMock = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])));
    vi.stubGlobal('fetch', fetchMock);
    try {
      expect([...await loadLocked('/cases/x/en.lock')]).toEqual([1, 2, 3]);
      expect(fetchMock).toHaveBeenCalledWith('/cases/x/en.lock', { cache: 'no-cache' });
      fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));
      await expect(loadLocked('/cases/x/gone.lock')).rejects.toThrow('404');
    } finally { vi.unstubAllGlobals(); }
  });
});
