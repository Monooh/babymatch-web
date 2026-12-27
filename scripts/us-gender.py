#!/usr/bin/env python3
# Which names are for girls, for boys or for both in the United States, from the last three years of SSA births.
#   python3 scripts/us-gender.py        needs data/stats/cache/en-names.zip (https://www.ssa.gov/oact/babynames/names.zip)
# Writes data/stats/en-gender.json, which scripts/build-data.mjs reads: 95 % or more of one sex makes it that sex's name,
# 15 % or more of each makes it a name for both, and in between the dataset keeps its own answer unless it says the opposite.
import collections, json, unicodedata, zipfile

z = zipfile.ZipFile('data/stats/cache/en-names.zip')
born = collections.defaultdict(lambda: [0, 0])
for year in (2023, 2024, 2025):
    for line in z.read(f'yob{year}.txt').decode().split():
        name, sex, n = line.split(',')
        born[name.lower()][sex == 'M'] += int(n)
plain = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower()
rows = json.load(open('public/data/names.en.json'))
twice = collections.Counter(plain(r[2]) for r in rows)
out = {}
for r in rows:
    key = plain(r[2])
    girls, boys = born.get(key, (0, 0))
    # Two entries with one spelling are two different names (Angel, a boy; Àngel, a girl): each keeps its own.
    if girls + boys < 150 or twice[key] > 1: continue
    share = girls / (girls + boys)
    g = 'f' if share >= .95 else 'm' if share <= .05 else 'u' if .15 <= share <= .85 else None
    if g is None and r[3] != 'u' and (share > .5) != (r[3] == 'f'): g = 'u'
    if g: out[r[1]] = g
json.dump(out, open('data/stats/en-gender.json', 'w'), separators=(',', ':'), sort_keys=True)
print(len(out), 'names;', sum(1 for r in rows if out.get(r[1], r[3]) != r[3]), 'change')
