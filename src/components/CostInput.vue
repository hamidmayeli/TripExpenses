<template>
  <form class="expense-card" @submit.prevent="save">
    <div class="card-heading">
      <div>
        <p class="eyebrow">NEW EXPENSE</p>
        <h2>Add an expense</h2>
        <p class="card-description">Add the details, then choose how to share it.</p>
      </div>
      <span class="heading-sparkle" aria-hidden="true">✦</span>
    </div>

    <div v-if="people.length === 0" class="empty-people">
      Add people to your trip first. You can manage the list from the People tab.
    </div>
    <div class="form-grid">
      <label class="field">
        <span>Who paid?</span>
        <select v-model="payer" required :disabled="people.length === 0">
          <option value="" disabled>Select a person</option>
          <option v-for="person in people" :key="person" :value="person">{{ person }}</option>
        </select>
      </label>
      <label class="field">
        <span>Amount</span>
        <div class="amount-field">
          <input v-model.number="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required />
          <select v-model="currency" aria-label="Currency">
            <option v-for="item in currencies" :key="item" :value="item">{{ item }}</option>
          </select>
        </div>
      </label>
      <label class="field field-wide">
        <span>What was it?</span>
        <input v-model.trim="what" type="text" placeholder="Dinner by the river" required />
      </label>
    </div>

    <section class="share-section" aria-labelledby="share-title">
      <div class="share-heading">
        <div>
          <h3 id="share-title">Who’s chipping in?</h3>
          <p>Set individual amounts, then split what’s left.</p>
        </div>
        <span class="remaining-badge" :class="{ 'is-over': remaining < 0, 'is-settled': remaining === 0 }">
          {{ remaining < 0 ? 'Over by' : remaining === 0 ? 'All set' : 'Left to split' }}
          <strong v-if="remaining !== 0">{{ currency }} {{ Math.abs(remaining).toFixed(2) }}</strong>
        </span>
      </div>

      <div class="share-labels" aria-hidden="true">
        <span>Person</span>
        <span>Share amount</span>
        <span></span>
      </div>
      <div v-for="(share, index) in shares" :key="index" class="share-row">
        <label class="field">
          <span class="visually-hidden">Person for share {{ index + 1 }}</span>
          <select v-model="share.who" required :disabled="people.length === 0">
            <option value="" disabled>Select a person</option>
            <option v-for="person in people" :key="person" :value="person">{{ person }}</option>
          </select>
        </label>
        <label class="field">
          <span class="visually-hidden">Share amount for {{ share.who || 'person' }}</span>
          <div class="share-amount">
            <span>{{ currency }}</span>
            <input v-model.number="share.amount" type="number" min="0" step="0.01" placeholder="0.00" required />
          </div>
        </label>
        <button class="remove-share" type="button" aria-label="Remove share" @click="removeShare(index)">×</button>
      </div>

      <button class="add-share-button" type="button" @click="addShare">＋ Add a person’s share</button>

      <div class="split-panel">
        <div class="split-copy">
          <span class="split-icon" aria-hidden="true">↗</span>
          <div>
            <strong>Split the remainder evenly</strong>
            <p v-if="remaining > 0">
              Choose who shares the remaining {{ currency }} {{ remaining.toFixed(2) }}.
            </p>
            <p v-else-if="remaining < 0">Reduce a share before splitting the remainder.</p>
            <p v-else>Your shares add up to the expense total.</p>
          </div>
        </div>
        <div v-if="people.length" class="people-picker">
          <button
            v-for="person in people"
            :key="person"
            type="button"
            class="person-chip"
            :class="{ selected: remainderPeople.includes(person) }"
            :aria-pressed="remainderPeople.includes(person)"
            @click="toggleRemainderPerson(person)"
          >
            {{ person }}
          </button>
          <button v-if="remainderPeople.length !== people.length" type="button" class="select-all" @click="selectAllPeople">
            Select all
          </button>
        </div>
        <button
          class="split-button"
          type="button"
          :disabled="remaining <= 0 || remainderPeople.length === 0"
          @click="splitRemainder"
        >
          Split {{ remainderPeople.length ? `between ${remainderPeople.length}` : '' }}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>

    <div class="form-actions">
      <button class="save-button" type="submit">{{ editData ? 'Save changes' : 'Save expense' }} <span>·</span> {{ currency }} {{ (amount ?? 0).toFixed(2) }}</button>
      <button v-if="editData" class="cancel-button" type="button" @click="emit('cancel')">Cancel</button>
    </div>
    <ConfirmDialog ref="dialog" />
  </form>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { saveRecord, validateRecord } from '@/store'
import ConfirmDialog from './ConfirmDialog.vue'

const props = defineProps<{
  editData?: CostData
  people: string[]
}>()

const emit = defineEmits<{
  (e: 'save', data: CostData): void
  (e: 'cancel'): void
}>()

const payer = ref('')
const amount = ref<number | null>(null)
const currency = ref('EUR')
const currencies = ['EUR', 'GBP']
const what = ref('')
const shares = ref<Share[]>([{ who: '', amount: null }])
const remainderPeople = ref<string[]>([])
const dialog = ref<InstanceType<typeof ConfirmDialog>>()

const remaining = computed(() => {
  const total = (amount.value ?? 0) - shares.value.reduce((sum, share) => sum + (share.amount || 0), 0)
  return Math.round((total + Number.EPSILON) * 100) / 100
})

watch(
  () => props.editData,
  (data) => {
    if (!data) return
    payer.value = data.payer
    amount.value = data.amount
    currency.value = data.currency
    what.value = data.what
    shares.value = data.shares.map((share) => ({ ...share }))
  },
  { immediate: true },
)

function addShare() {
  shares.value.push({ who: '', amount: null })
}

function removeShare(index: number) {
  shares.value.splice(index, 1)
}

function toggleRemainderPerson(person: string) {
  remainderPeople.value = remainderPeople.value.includes(person)
    ? remainderPeople.value.filter((selected) => selected !== person)
    : [...remainderPeople.value, person]
}

function selectAllPeople() {
  remainderPeople.value = [...props.people]
}

function splitRemainder() {
  const selectedPeople = remainderPeople.value.filter((person) => props.people.includes(person))
  const cents = Math.round(remaining.value * 100)
  if (cents <= 0 || selectedPeople.length === 0) return

  const baseCents = Math.floor(cents / selectedPeople.length)
  const extraCents = cents % selectedPeople.length
  selectedPeople.forEach((person, index) => {
    shares.value.push({
      who: person,
      amount: (baseCents + (index < extraCents ? 1 : 0)) / 100,
    })
  })
  remainderPeople.value = []
}

function save() {
  const record: CostData = {
    payer: payer.value,
    amount: amount.value,
    currency: currency.value,
    what: what.value,
    shares: shares.value.map((share) => ({ ...share })),
  }

  try {
    validateRecord(record)
    if (!props.editData) saveRecord(record)
    emit('save', record)

    if (!props.editData) {
      payer.value = ''
      amount.value = null
      currency.value = 'EUR'
      what.value = ''
      shares.value = [{ who: '', amount: null }]
      remainderPeople.value = []
    }
  } catch (error) {
    dialog.value?.alert('Error saving record\n' + error)
  }
}
</script>

<style scoped>
.expense-card {
  display: grid;
  gap: 1.5rem;
  padding: clamp(1.15rem, 3vw, 2rem);
  border: 1px solid var(--line);
  border-radius: 1.5rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.card-heading,
.share-heading,
.split-copy,
.form-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.eyebrow {
  margin: 0 0 .4rem;
  color: var(--accent);
  font-size: .68rem;
  font-weight: 800;
  letter-spacing: .12em;
}

h2,
h3,
p {
  margin-top: 0;
}

h2 {
  margin-bottom: .3rem;
  color: var(--ink);
  font-size: 1.3rem;
  font-weight: 750;
  letter-spacing: -.025em;
}

h3 {
  margin-bottom: .25rem;
  color: var(--ink);
  font-size: 1rem;
  font-weight: 750;
}

.card-description,
.share-heading p,
.split-copy p {
  margin-bottom: 0;
  color: var(--muted);
  font-size: .84rem;
}

.heading-sparkle {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 1rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1.3rem;
}

.empty-people {
  padding: .8rem 1rem;
  border-radius: .9rem;
  background: var(--accent-soft);
  color: var(--ink);
  font-size: .85rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field {
  display: grid;
  min-width: 0;
  gap: .45rem;
  color: var(--muted);
  font-size: .75rem;
  font-weight: 700;
}

.field-wide {
  grid-column: 1 / -1;
}

.field input,
.field select,
.amount-field,
.share-amount {
  width: 100%;
  min-width: 0;
  height: 2.8rem;
  border: 1px solid var(--line);
  border-radius: .85rem;
  background: var(--input);
  color: var(--ink);
  font: inherit;
}

.field input,
.field select {
  padding: 0 .85rem;
  outline: none;
}

.field input:focus,
.field select:focus,
.amount-field:focus-within,
.share-amount:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
}

.field input::placeholder {
  color: var(--muted);
  opacity: .7;
}

.amount-field,
.share-amount {
  display: flex;
  align-items: center;
  overflow: hidden;
}

.amount-field input,
.share-amount input {
  height: 100%;
  border: 0;
  box-shadow: none;
}

.amount-field select {
  width: 5.3rem;
  height: 100%;
  padding: 0 .5rem;
  border: 0;
  border-left: 1px solid var(--line);
  border-radius: 0;
  background: transparent;
}

.share-section {
  display: grid;
  gap: 1rem;
  padding-top: 1.3rem;
  border-top: 1px solid var(--line);
}

.remaining-badge {
  display: grid;
  justify-items: end;
  gap: .1rem;
  flex: 0 0 auto;
  color: var(--muted);
  font-size: .67rem;
}

.remaining-badge strong {
  color: var(--accent);
  font-size: .82rem;
}

.remaining-badge.is-over strong {
  color: var(--danger-ink);
}

.remaining-badge.is-settled {
  color: var(--accent);
  font-weight: 750;
}

.share-labels,
.share-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, .8fr) 2.6rem;
  align-items: center;
  gap: .65rem;
}

.share-labels {
  color: var(--muted);
  font-size: .68rem;
  font-weight: 750;
}

.share-labels span:nth-child(2) {
  grid-column: 2;
}

.share-row .field {
  align-self: stretch;
}

.share-amount {
  gap: .45rem;
  padding-left: .75rem;
  color: var(--muted);
  font-size: .75rem;
}

.share-amount input {
  min-width: 0;
  padding: 0 .5rem 0 0;
}

.remove-share {
  display: grid;
  width: 2.6rem;
  height: 2.6rem;
  place-items: center;
  border: 0;
  border-radius: .8rem;
  background: var(--accent-soft);
  color: var(--accent);
  cursor: pointer;
  font-size: 1.25rem;
}

.add-share-button,
.select-all,
.cancel-button {
  justify-self: start;
  padding: .25rem 0;
  border: 0;
  background: transparent;
  color: var(--accent);
  cursor: pointer;
  font: inherit;
  font-size: .8rem;
  font-weight: 750;
}

.split-panel {
  display: grid;
  gap: .85rem;
  padding: 1rem;
  border: 1px solid color-mix(in srgb, var(--accent) 12%, var(--line));
  border-radius: 1rem;
  background: var(--accent-soft);
}

.split-copy {
  justify-content: flex-start;
}

.split-icon {
  display: grid;
  width: 2rem;
  height: 2rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: .7rem;
  background: var(--surface);
  color: var(--accent);
  font-weight: 800;
}

.split-copy strong {
  color: var(--ink);
  font-size: .82rem;
}

.split-copy p {
  margin-top: .2rem;
  font-size: .75rem;
}

.people-picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .45rem;
}

.person-chip {
  padding: .4rem .7rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink);
  cursor: pointer;
  font: inherit;
  font-size: .72rem;
  transition: background .15s, color .15s, border-color .15s;
}

.person-chip.selected {
  border-color: var(--accent);
  background: var(--accent);
  color: #fff;
}

.select-all {
  font-size: .72rem;
}

.split-button,
.save-button {
  display: flex;
  min-height: 2.8rem;
  align-items: center;
  justify-content: center;
  gap: .5rem;
  border: 0;
  border-radius: .9rem;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-size: .85rem;
  font-weight: 750;
  transition: transform .15s, opacity .15s;
}

.split-button {
  justify-self: start;
  min-height: 2.3rem;
  padding: 0 .9rem;
  border-radius: .75rem;
  font-size: .75rem;
}

.split-button:disabled {
  cursor: not-allowed;
  opacity: .45;
}

.save-button {
  width: 100%;
  padding: 0 1rem;
}

.save-button:hover:not(:disabled),
.split-button:hover:not(:disabled) {
  transform: translateY(-1px);
}

.cancel-button {
  flex: 0 0 auto;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}

@media (max-width: 560px) {
  .expense-card {
    gap: 1.2rem;
    border-radius: 1.25rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .field-wide {
    grid-column: auto;
  }

  .share-labels,
  .share-row {
    grid-template-columns: minmax(0, 1fr) minmax(0, .85fr) 2.3rem;
    gap: .45rem;
  }

  .remove-share {
    width: 2.3rem;
    height: 2.6rem;
  }

  .form-actions {
    align-items: stretch;
  }
}
</style>
