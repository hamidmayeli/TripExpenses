<template>
  <main class="page-container">
    <section class="page-intro">
      <div>
        <p class="eyebrow">APP ACTIVITY</p>
        <h1>System logs</h1>
        <p class="page-description">A handy record of what’s happened in the app.</p>
      </div>
      <span class="logs-illustration" aria-hidden="true">≡</span>
    </section>

    <div v-if="logs.length === 0" class="logs-empty">No activity to show yet.</div>
    <ul v-else class="log-list">
      <li v-for="(log, index) in logs" :key="index" class="log-card" :class="`log-${log.type}`">
        <div class="log-heading">
          <div class="log-kind">
            <span class="log-dot"></span>
            <span>{{ log.type }}</span>
          </div>
          <time>{{ formatDate(log.date) }}</time>
        </div>
        <p class="log-message">{{ log.message }}</p>
        <pre>{{ formatData(log.data) }}</pre>
      </li>
    </ul>
  </main>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { getLogs } from '@/store'

const logs = ref<Log[]>(getLogs())

function formatDate(date: Date): string {
  return date.toLocaleString()
}

function formatData(data: object): string {
  return JSON.stringify(data, null, 2)
}
</script>

<style scoped>
.page-intro {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.eyebrow {
  margin: 0 0 .45rem;
  color: var(--accent);
  font-size: .68rem;
  font-weight: 800;
  letter-spacing: .12em;
}

h1 {
  margin: 0;
  color: var(--ink);
  font-size: clamp(2rem, 5vw, 2.8rem);
  font-weight: 800;
  letter-spacing: -.05em;
  line-height: 1.05;
}

.page-description {
  margin: .55rem 0 0;
  color: var(--muted);
}

.logs-illustration {
  display: grid;
  width: 3.5rem;
  height: 3.5rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 1.2rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1.7rem;
}

.logs-empty {
  padding: 2rem;
  border: 1px dashed var(--line);
  border-radius: 1.2rem;
  color: var(--muted);
  text-align: center;
}

.log-list {
  display: grid;
  gap: .75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.log-card {
  padding: 1rem 1.1rem;
  border: 1px solid var(--line);
  border-radius: 1.1rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.log-heading,
.log-kind {
  display: flex;
  align-items: center;
}

.log-heading {
  justify-content: space-between;
  gap: 1rem;
}

.log-kind {
  gap: .45rem;
  color: var(--ink);
  font-size: .75rem;
  font-weight: 750;
  text-transform: capitalize;
}

.log-kind .log-dot {
  width: .5rem;
  height: .5rem;
  border-radius: 50%;
  background: #6886d8;
}

.log-warning .log-dot {
  background: #d6993d;
}

.log-error .log-dot {
  background: #cc6874;
}

time {
  color: var(--muted);
  font-size: .7rem;
}

.log-message {
  margin: .6rem 0;
  color: var(--ink);
  font-size: .85rem;
  font-weight: 600;
}

pre {
  max-height: 14rem;
  overflow: auto;
  margin: 0;
  padding: .75rem;
  border-radius: .75rem;
  background: var(--accent-soft);
  color: var(--muted);
  font-size: .72rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
