<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { getRecords } from '@/store'

type Theme = 'light' | 'dark'
const THEME_STORAGE_KEY = 'trip-expenses-theme'

function getInitialTheme(): Theme {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const theme = ref<Theme>(getInitialTheme())

watch(
  theme,
  (value) => {
    document.documentElement.dataset.theme = value
    localStorage.setItem(THEME_STORAGE_KEY, value)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', value === 'dark' ? '#1d1820' : '#bb587d')
  },
  { immediate: true },
)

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

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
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
    <button
      class="theme-toggle"
      type="button"
      :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`"
      :aria-pressed="theme === 'dark'"
      @click="toggleTheme"
    >
      <span class="theme-toggle-icon" aria-hidden="true">{{ theme === 'dark' ? '☀' : '☾' }}</span>
      <span class="theme-toggle-label">{{ theme === 'dark' ? 'Light mode' : 'Dark mode' }}</span>
    </button>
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
