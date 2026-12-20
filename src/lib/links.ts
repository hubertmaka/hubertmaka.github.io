// TypeScript port of feature_extraction.py from URL-Phishing-Detection.
// It has to count exactly what the Python code counted during training, quirks included.

const CHARACTERS = [...`!@#$%^&*(){}[]~\`:;|\\,.<>?/+=-_'"`];

const SHORTENERS = `bit.ly goo.gl tinyurl.com t.co ow.ly is.gd shorte.st adf.ly bc.vc cli.gs cutt.us u.to j.mp v.gd qr.ae tr.im
prettylinkpro.com yourls.org slink.be scrnch.me filoops.info vzturl.com x.co zzb.bz 1url.com tweez.me v.tl lnkd.in dft.ba yep.it
hurl.me url.ie link.zip.net cort.as po.st 4sq.com 1u.bb awk.fr buzurl.com cutt.ly t2m.io waa.ai get.shorty tiny.cc short.to snip.ly
pt.link cl.lk soo.gd ity.im yfrog.com twitthis.com u.nu plurl.me urlx.ie poprl.com to.ly bit.do rb.gy shorturl.at clicky.me
budurl.com trim.li qr.net url.kz ur2.me 2.tu zpag.es xlink.me goshrink.com picz.us tinyarrows.net chilp.it nanoref.com notlong.com
post.ly xrl.us url4.eu virl.ws migre.me buk.me cuturls.com fun.ly snipurl.com golinks.co viralurl.biz twurl.nl merky.de`.split(/\s+/);

// The dots stay unescaped, as in the original pattern.
const SHORTENER_PATTERN = new RegExp(`^https?://(www\\.)?(${SHORTENERS.join('|')})`);

interface Parts { scheme: string; host: string; path: string }

function split(url: string): Parts {
  const parse = (value: string): Parts => {
    const clean = value.replace(/[\t\r\n]/g, '');
    const match = /^([a-zA-Z][a-zA-Z0-9+.-]*):(.*)$/s.exec(clean);
    const scheme = match ? match[1]!.toLowerCase() : '';
    let rest = match ? match[2]! : clean;
    let host = '';
    if (rest.startsWith('//')) {
      const end = rest.slice(2).search(/[/?#]/);
      host = end < 0 ? rest.slice(2) : rest.slice(2, end + 2);
      rest = end < 0 ? '' : rest.slice(end + 2);
    }
    return { scheme, host, path: rest.split(/[?#]/)[0]! };
  };
  const parts = parse(/^https?:\/\//.test(url) ? url : `noscheme://${url}`);
  // Python refuses unbalanced brackets; the original code then retries without them and without a scheme.
  return parts.host.includes('[') === parts.host.includes(']') ? parts : parse(url.replaceAll('[', '').replaceAll(']', ''));
}

function isIpAddress(host: string): boolean {
  const value = host.replace(/^\[+/, '').replace(/\]+$/, '');
  if (/^\d+\.\d+\.\d+\.\d+$/.test(value)) return value.split('.').every((part) => String(Number(part)) === part && Number(part) < 256);
  return value.includes(':') && /^[0-9a-f:.]+$/i.test(value) && URL.canParse(`http://[${value}]/`);
}

/** The 45 numbers the model looks at, by feature name. */
export function linkFeatures(input: string): Record<string, number> {
  let url = input.trim().replaceAll(' ', '+');
  if (split(url).path === '/' && url.endsWith('/')) url = url.slice(0, -1);
  const { scheme, host, path } = split(url);
  const symbols = [...url];
  const count = (text: string, character: string) => text.split(character).length - 1;
  const letters = symbols.filter((symbol) => /\p{L}/u.test(symbol)).length;
  const dots = count(host, '.');

  const features: Record<string, number> = {
    URL_LENGTH: symbols.length,
    HAVE_IP: Number(isIpAddress(host)),
    LONGER_THAN_MEAN: Number(symbols.length > 59),
  };
  for (const character of CHARACTERS) features[character] = count(url, character);
  return {
    ...features,
    HAVE_HTTPS: Number(url.startsWith('https')),
    ABNORMAL_URL: Number(host === '' || scheme === 'noscheme' || letters === 0 || dots < 1),
    // Python's isdigit() also accepts superscript and subscript digits.
    DIGITS_AMOUNT: symbols.filter((symbol) => /[\p{Nd}\u00b2\u00b3\u00b9\u2070\u2074-\u2079\u2080-\u2089]/u.test(symbol)).length,
    LETTERS_AMOUNT: letters,
    PATH_DEPTH: count(path, '/'),
    DOTS_IN_NETLOC: dots,
    NETLOC_LEN: [...host].length,
    HAVE_SHORTENING_PATTERNS: Number(SHORTENER_PATTERN.test(url)),
    HAVE_WWW_PREFIX: Number(host.startsWith('www.')),
    NUMBER_OF_WORDS_IN_NETLOC: dots + 1,
  };
}
