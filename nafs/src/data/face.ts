/**
 * فتح القفل بالوجه أو البصمة على هذا الجهاز وحده. يقوم مقام كتابة الرمز لفتح الشاشة،
 * ولا يرسل شيئًا، ولا يُدخل جهازًا جديدًا.
 */
const KEY = 'nafs.face.v1';
const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const stored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const face = {
  get on() {
    return stored() !== null;
  },
  available: async () => (await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.().catch(() => false)) ?? false,
  async enable(): Promise<boolean> {
    try {
      const made = (await navigator.credentials.create({
        publicKey: {
          challenge: random(32), rp: { name: 'نَفْس' }, user: { id: random(16), name: 'me', displayName: 'me' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
        },
      })) as PublicKeyCredential | null;
      if (!made) return false;
      localStorage.setItem(KEY, [...new Uint8Array(made.rawId)].map((b) => b.toString(16).padStart(2, '0')).join(''));
      return true;
    } catch {
      return false;
    }
  },
  disable: () => localStorage.removeItem(KEY),
  async verify(): Promise<boolean> {
    const id = stored();
    if (!id) return false;
    try {
      const got = (await navigator.credentials.get({
        publicKey: {
          challenge: random(32), userVerification: 'required',
          allowCredentials: [{ type: 'public-key', id: Uint8Array.from(id.match(/../g)!, (h) => parseInt(h, 16)), transports: ['internal'] }],
        },
      })) as PublicKeyCredential | null;
      // البت الثالث: تحقّق الجهاز من صاحبه، لا من وجود أحد أمامه فقط
      return Boolean(got && new Uint8Array((got.response as AuthenticatorAssertionResponse).authenticatorData)[32]! & 4);
    } catch {
      return false;
    }
  },
};
