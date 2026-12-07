<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import CostInput from '../components/CostInput.vue'
import CostList from '../components/CostList.vue'
import { getPeople, getRecords, removeRecord, updateRecord } from '@/store'

const costs = ref<CostData[]>(getRecords())
const people = ref<string[]>(getPeople())

function handleSave(data: CostData) {
  costs.value.push(data)
}

function handleRemove(index: number) {
  removeRecord(index)
  costs.value = getRecords()
}

function handleUpdate(index: number, data: CostData) {
  updateRecord(index, data)
  costs.value = getRecords()
}
</script>

<template>
  <main class="page-container">
    <section class="page-intro">
      <div>
        <p class="eyebrow">YOUR TRIP, ALL TOGETHER</p>
        <h1>Expenses</h1>
        <p class="page-description">Keep the little costs in one happy place.</p>
      </div>
      <RouterLink class="people-shortcut" to="/people">
        <span class="avatar-stack" aria-hidden="true"><i>☺</i><i>☺</i><i>☺</i></span>
        <span>{{ people.length }} {{ people.length === 1 ? 'person' : 'people' }}</span>
        <span aria-hidden="true">→</span>
      </RouterLink>
    </section>

    <CostInput :people="people" @save="handleSave" />

    <section class="expense-list-section">
      <div class="section-title-row">
        <div>
          <h2>Recent expenses</h2>
          <p>{{ costs.length }} {{ costs.length === 1 ? 'expense' : 'expenses' }} so far</p>
        </div>
        <span class="section-sparkle" aria-hidden="true">✷</span>
      </div>
      <CostList :costs="costs" :people="people" @remove="handleRemove" @update="handleUpdate" />
    </section>
  </main>
</template>

<style scoped>
.page-intro {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.page-intro .eyebrow {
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

.people-shortcut {
  display: flex;
  min-height: 2.8rem;
  align-items: center;
  gap: .55rem;
  padding: .3rem .8rem .3rem .4rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink);
  font-size: .8rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}

.avatar-stack {
  display: flex;
  padding-left: .25rem;
}

.avatar-stack i {
  display: grid;
  width: 1.65rem;
  height: 1.65rem;
  margin-left: -.25rem;
  place-items: center;
  border: 2px solid var(--surface);
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: .75rem;
  font-style: normal;
}

.section-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 2rem 0 .85rem;
}

.section-title-row h2 {
  margin: 0;
  color: var(--ink);
  font-size: 1.25rem;
  font-weight: 750;
}

.section-title-row p {
  margin: .25rem 0 0;
  color: var(--muted);
  font-size: .82rem;
}

.section-sparkle {
  display: grid;
  width: 2.4rem;
  height: 2.4rem;
  place-items: center;
  border-radius: .9rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1.25rem;
}

@media (max-width: 520px) {
  .page-intro {
    align-items: flex-start;
  }

  .people-shortcut {
    gap: .3rem;
    padding-right: .55rem;
    font-size: .72rem;
  }

  .avatar-stack i {
    width: 1.4rem;
    height: 1.4rem;
  }
}
</style>
