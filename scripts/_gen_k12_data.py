# -*- coding: utf-8 -*-
"""从已校验的 tweets_k12_30.json 生成网站专题页数据 src/data/k12Categories.ts"""
import json, re

posts = json.load(open('../tweets_k12_30.json', encoding='utf-8'))
assert len(posts) == 30

STAGES = (
    ['primary'] * 8 + ['all', 'all'] + ['junior'] * 10 + ['senior'] * 9 + ['all']
)
assert len(STAGES) == 30

BADGE = {
    'primary': 'border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    'junior': 'border-blue-500/20 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
    'senior': 'border-rose-500/20 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
    'all': 'border-amber-500/20 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
}

def js(s):
    return json.dumps(s, ensure_ascii=False)

cats = []
for i, p in enumerate(posts):
    lines = p['text'].split('\n')
    # 推荐语：标题后空行的一行
    intro = lines[2].strip()
    ids = re.findall(r'^   https://www\.wangpan8\.com/resource/([^\s]+)$', p['text'], flags=re.M)
    assert len(ids) == p['count'], (i, len(ids), p['count'])
    cats.append({
        'id': 'k12-%02d' % p['index'],
        'num': p['index'],
        'name': p['category'],
        'stage': STAGES[i],
        'description': intro,
        'badgeColor': BADGE[STAGES[i]],
        'resourceIds': ids,
    })

out = []
out.append("import { ResourceItem } from '../types';")
out.append('')
out.append("export type K12StageType = 'all' | 'primary' | 'junior' | 'senior';")
out.append('')
out.append('export interface K12CategoryDef {')
out.append('  id: string;')
out.append('  num: number;')
out.append('  name: string;')
out.append("  stage: 'primary' | 'junior' | 'senior' | 'all';")
out.append('  description: string;')
out.append('  badgeColor: string;')
out.append('  resourceIds: string[];')
out.append('}')
out.append('')
out.append('export const K12_CATEGORIES_DATA: K12CategoryDef[] = [')
for c in cats:
    out.append('  {')
    out.append('    id: %s, num: %d, name: %s, stage: %s,' % (js(c['id']), c['num'], js(c['name']), js(c['stage'])))
    out.append('    description: %s,' % js(c['description']))
    out.append('    badgeColor: %s,' % js(c['badgeColor']))
    out.append('    resourceIds: [')
    for rid in c['resourceIds']:
        out.append('      %s,' % js(rid))
    out.append('    ]')
    out.append('  },')
out.append('];')
out.append('')
out.append('export interface K12CategoryWithResources extends K12CategoryDef {')
out.append('  items: ResourceItem[];')
out.append('}')
out.append('')
out.append('export function getK12Categories(allResources: ResourceItem[]): K12CategoryWithResources[] {')
out.append('  const resourceMap = new Map<string, ResourceItem>();')
out.append('  allResources.forEach(r => resourceMap.set(r.id, r));')
out.append('  return K12_CATEGORIES_DATA.map(cat => ({')
out.append('    ...cat,')
out.append('    items: cat.resourceIds')
out.append('      .map(id => resourceMap.get(id))')
out.append('      .filter((item): item is ResourceItem => Boolean(item))')
out.append('  }));')
out.append('}')
out.append('')

open('src/data/k12Categories.ts', 'w', encoding='utf-8').write('\n'.join(out))
print('written src/data/k12Categories.ts, categories', len(cats), 'entries', sum(len(c['resourceIds']) for c in cats))
