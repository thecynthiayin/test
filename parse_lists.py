import html
import re
from pathlib import Path

tmp = Path('.love_data')


def clean(s):
    s = re.sub(r'<br\s*/?>', ' / ', s, flags=re.I)
    s = re.sub(r'<[^>]+>', '', s)
    s = html.unescape(s)
    s = s.replace('\ufeff', '').replace('\xa0', ' ')
    return re.sub(r'\s+', ' ', s).strip()


# Freelang
raw = (tmp / 'freelang.html').read_text(encoding='utf-8', errors='replace')
rows = re.findall(r"<tr valign=top><td class='lang'>(.*?)</td>\s*<td[^>]*>(.*?)</td>\s*<td class='trad'>(.*?)</td></tr>", raw, re.S)
out = []
for lang, country, trad in rows:
    out.append('\t'.join(clean(x) for x in (lang, country, trad)))
(tmp / 'freelang.tsv').write_text('\n'.join(out), encoding='utf-8')
print('freelang', len(out))

# Omniglot
raw = (tmp / 'omniglot.html').read_text(encoding='utf-8', errors='replace')
rows = re.findall(r'<tr[^>]*>\s*<td[^>]*>(.*?)</td>\s*<td[^>]*>(.*?)</td>\s*</tr>', raw, re.S)
out = []
for lang, trad in rows:
    l, t = clean(lang), clean(trad)
    if not l or len(l) > 60 or len(t) > 220:
        continue
    out.append(f'{l}\t{t}')
(tmp / 'omniglot.tsv').write_text('\n'.join(out), encoding='utf-8')
print('omniglot', len(out))
