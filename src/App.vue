<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { getRecords } from '@/store'

const navigation = [
  { label: 'Expenses', to: '/', icon: '▤' },
  { label: 'People', to: '/people', icon: '●' },
  { label: 'Summary', to: '/summary', icon: '◒' },
  { label: 'Logs', to: '/logs', icon: '≡' },
]

function toYaml(records: CostData[]): string {
  if (records.length === 0) return 'records: []\n'
  let yaml = 'records:\n'
  for (const record of records) {
    yaml += `  - payer: "${record.payer}"\n`
    yaml += `    amount: ${record.amount ?? 'null'}\n`
    yaml += `    currency: "${record.currency}"\n`
    yaml += `    what: "${record.what}"\n`
    yaml += '    shares:\n'
    for (const share of record.shares) {
      yaml += `      - who: "${share.who}"\n`
      yaml += `        amount: ${share.amount ?? 'null'}\n`
    }
  }
  return yaml
}

async function exportToClipboard() {
  const yaml = toYaml(getRecords())
  await navigator.clipboard.writeText(yaml)
}
</script>

<template>
  <header class="app-header">
    <RouterLink class="brand-link" to="/" aria-label="Trip Expenses home">
      <span class="brand-mark" aria-hidden="true">✦</span>
      <span>goodtrip</span>
    </RouterLink>
    <nav class="desktop-nav" aria-label="Primary navigation">
      <RouterLink v-for="item in navigation" :key="item.to" :to="item.to" class="desktop-nav-link">
        {{ item.label }}
      </RouterLink>
    </nav>
    <button class="export-button" type="button" @click="exportToClipboard">
      <span aria-hidden="true">↗</span> Export
    </button>
  </header>

  <RouterView />

  <nav class="mobile-tabbar" aria-label="Primary navigation">
    <RouterLink v-for="item in navigation" :key="item.to" :to="item.to" class="mobile-tab">
      <span class="mobile-tab-icon" aria-hidden="true">{{ item.icon }}</span>
      <span>{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>
