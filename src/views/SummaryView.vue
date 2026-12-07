<script setup lang="ts">
import { ref } from 'vue'
import CostSummary from '@/components/CostSummary.vue'
import { getRecords } from '@/store'

const costs = ref<CostData[]>(getRecords())
</script>

<template>
  <main class="page-container">
    <section class="page-intro">
      <div>
        <p class="eyebrow">EVERYONE’S SHARE, AT A GLANCE</p>
        <h1>Trip summary</h1>
        <p class="page-description">See who covered what and how to settle up.</p>
      </div>
      <span class="summary-illustration" aria-hidden="true">↗</span>
    </section>
    <div class="conversion-note">Amounts are shown in GBP. EUR expenses use the latest available rate.</div>
    <CostSummary :costs="costs" />
  </main>
</template>

<style scoped>
.page-intro {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
  margin-bottom: 1.25rem;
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

.summary-illustration {
  display: grid;
  width: 3.5rem;
  height: 3.5rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 1.2rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1.6rem;
  font-weight: 800;
}

.conversion-note {
  margin-bottom: 1rem;
  color: var(--muted);
  font-size: .77rem;
}
</style>
