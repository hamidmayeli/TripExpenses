<template>
  <div v-if="costs.length" class="cost-list">
    <article v-for="(cost, index) in costs" :key="index" class="cost-card">
      <template v-if="editIndex !== index">
        <div class="cost-card-top">
          <div class="cost-avatar" aria-hidden="true">{{ cost.payer.charAt(0).toUpperCase() }}</div>
          <div class="cost-main">
            <div class="cost-title-row">
              <h3>{{ cost.what }}</h3>
              <strong class="cost-total">{{ cost.currency }} {{ (cost.amount ?? 0).toFixed(2) }}</strong>
            </div>
            <p class="cost-meta">Paid by {{ cost.payer }}</p>
            <div class="share-chips">
              <span v-for="(share, shareIndex) in cost.shares" :key="shareIndex" class="share-chip">
                {{ share.who }} <strong>{{ cost.currency }} {{ (share.amount ?? 0).toFixed(2) }}</strong>
              </span>
            </div>
          </div>
          <div class="cost-actions">
            <button type="button" class="icon-button" :aria-label="`Edit ${cost.what}`" @click="startEdit(index)">✎</button>
            <button type="button" class="icon-button delete-button" :aria-label="`Delete ${cost.what}`" @click="removeItem(index)">×</button>
          </div>
        </div>
      </template>
      <CostInput v-else :edit-data="draft" :people="people" @save="(data) => saveEdit(index, data)" @cancel="cancelEdit" />
    </article>
    <ConfirmDialog ref="dialog" />
  </div>
  <div v-else class="empty-state">
    <span class="empty-illustration" aria-hidden="true">✦</span>
    <h3>No expenses yet</h3>
    <p>Once you add the first one, it’ll show up here.</p>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import ConfirmDialog from './ConfirmDialog.vue'
import CostInput from './CostInput.vue'

const emit = defineEmits<{
  (e: 'remove', index: number): void
  (e: 'update', index: number, data: CostData): void
}>()

const props = defineProps<{
  costs: CostData[]
  people: string[]
}>()
const dialog = ref<InstanceType<typeof ConfirmDialog>>()
const editIndex = ref<number | null>(null)
const draft = ref<CostData>({ payer: '', amount: null, currency: 'EUR', what: '', shares: [] })

function startEdit(index: number) {
  const cost = props.costs[index]
  draft.value = {
    payer: cost.payer,
    amount: cost.amount,
    currency: cost.currency,
    what: cost.what,
    shares: cost.shares.map((share) => ({ ...share })),
  }
  editIndex.value = index
}

function cancelEdit() {
  editIndex.value = null
}

function saveEdit(index: number, data: CostData) {
  emit('update', index, data)
  editIndex.value = null
}

async function removeItem(index: number) {
  const cost = props.costs[index]
  const confirmed = await dialog.value?.confirm(
    `Are you sure you want to delete this expense?\n${cost.payer} paid ${cost.currency} ${cost.amount}`,
  )
  if (confirmed) emit('remove', index)
}
</script>

<style scoped>
.cost-list {
  display: grid;
  gap: .75rem;
}

.cost-card {
  min-width: 0;
  padding: 1.1rem;
  border: 1px solid var(--line);
  border-radius: 1.25rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.cost-card-top {
  display: flex;
  align-items: flex-start;
  gap: .85rem;
}

.cost-avatar {
  display: grid;
  width: 2.7rem;
  height: 2.7rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 1rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1rem;
  font-weight: 800;
}

.cost-main {
  min-width: 0;
  flex: 1;
}

.cost-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: .75rem;
}

.cost-title-row h3 {
  overflow: hidden;
  margin: .1rem 0 0;
  color: var(--ink);
  font-size: .95rem;
  font-weight: 750;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cost-total {
  flex: 0 0 auto;
  color: var(--accent);
  font-size: .88rem;
}

.cost-meta {
  margin: .2rem 0 .65rem;
  color: var(--muted);
  font-size: .77rem;
}

.share-chips {
  display: flex;
  flex-wrap: wrap;
  gap: .4rem;
}

.share-chip {
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  padding: .3rem .55rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--ink);
  font-size: .68rem;
}

.share-chip strong {
  color: var(--accent);
  font-weight: 750;
}

.cost-actions {
  display: flex;
  flex: 0 0 auto;
  gap: .25rem;
}

.icon-button {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border: 0;
  border-radius: .7rem;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-size: 1.1rem;
}

.icon-button:hover {
  background: var(--accent-soft);
  color: var(--accent);
}

.delete-button:hover {
  background: var(--danger-bg);
  color: var(--danger-ink);
}

.empty-state {
  display: grid;
  justify-items: center;
  padding: 2.5rem 1rem;
  border: 1px dashed var(--line);
  border-radius: 1.25rem;
  background: color-mix(in srgb, var(--surface) 70%, transparent);
  text-align: center;
}

.empty-illustration {
  display: grid;
  width: 3rem;
  height: 3rem;
  place-items: center;
  border-radius: 1rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1.4rem;
}

.empty-state h3 {
  margin: .8rem 0 .25rem;
  color: var(--ink);
  font-weight: 750;
}

.empty-state p {
  margin: 0;
  color: var(--muted);
  font-size: .85rem;
}

@media (max-width: 520px) {
  .cost-card {
    padding: .85rem;
  }

  .cost-card-top {
    gap: .6rem;
  }

  .cost-title-row {
    align-items: flex-start;
    flex-direction: column;
    gap: .15rem;
  }
}
</style>
