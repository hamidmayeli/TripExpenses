<template>
  <section class="summary-content">
    <div class="rate-card">
      <div class="rate-card-heading">
        <div>
          <h2>EUR to GBP exchange rate</h2>
          <p>Set the rate used to convert EUR expenses into the summary.</p>
        </div>
        <span class="rate-status" :class="{ 'is-manual': manuallySet }">
          {{ manuallySet ? 'Your rate' : rateStatus }}
        </span>
      </div>
      <form class="rate-form" @submit.prevent="saveRate">
        <label class="rate-field">
          <span>1 EUR =</span>
          <input
            v-model.number="rateInput"
            type="number"
            min="0.0001"
            step="0.0001"
            required
            aria-label="Pounds per euro"
          />
          <span>GBP</span>
        </label>
        <button class="rate-save" type="submit">Save rate</button>
        <button v-if="manuallySet" class="rate-reset" type="button" @click="useAutomaticRate">
          Use automatic
        </button>
        <button v-else class="rate-reset" type="button" :disabled="isLoading" @click="refreshExchangeRate">
          {{ isLoading ? 'Updating…' : 'Refresh rate' }}
        </button>
      </form>
      <p v-if="rateError" class="rate-error" role="status">{{ rateError }}</p>
    </div>

    <div class="summary-grid">
      <article v-for="person in allPeople" :key="person" class="summary-card">
        <div class="summary-card-heading">
          <span class="person-avatar">{{ person.charAt(0).toUpperCase() }}</span>
          <span class="summary-name">{{ person }}</span>
        </div>
        <div class="summary-amounts">
          <div>
            <span>Paid</span>
            <strong>£{{ (actualPaid[person] ?? 0).toFixed(2) }}</strong>
          </div>
          <div>
            <span>Fair share</span>
            <strong>£{{ (fairShare[person] ?? 0).toFixed(2) }}</strong>
          </div>
        </div>
        <div class="balance-indicator" :class="balanceClass(balances[person] ?? 0)">
          <template v-if="(balances[person] ?? 0) > 0.005">
            Should receive <strong>£{{ balances[person].toFixed(2) }}</strong>
          </template>
          <template v-else-if="(balances[person] ?? 0) < -0.005">
            Should pay <strong>£{{ (-balances[person]).toFixed(2) }}</strong>
          </template>
          <template v-else>All settled up ✨</template>
        </div>
      </article>
    </div>
    <div v-if="allPeople.length === 0" class="summary-empty">
      Add expenses to see how the trip balances out.
    </div>
  </section>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import {
  cacheExchangeRate,
  clearManualExchangeRate,
  getExchangeRateSetting,
  saveManualExchangeRate,
} from '@/store'

interface ExchangeRateResponse {
  rates: Record<string, number>
}

const props = defineProps<{
  costs: CostData[]
}>()

const savedRate = getExchangeRateSetting()
const eurToGbp = ref(savedRate.rate)
const rateInput = ref<number | null>(savedRate.rate)
const manuallySet = ref(savedRate.manuallySet)
const isLoading = ref(false)
const rateStatus = ref(savedRate.rate === 0.85 ? 'Default rate' : 'Saved rate')
const rateError = ref('')

onMounted(() => {
  if (manuallySet.value) {
    rateStatus.value = 'Manual rate'
    return
  }
  void refreshExchangeRate()
})

async function refreshExchangeRate() {
  isLoading.value = true
  rateError.value = ''
  rateStatus.value = 'Updating rate…'
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/EUR')
    if (!response.ok) throw new Error(`Exchange rate request failed (${response.status})`)
    const json = (await response.json()) as ExchangeRateResponse
    const rate = json.rates.GBP
    if (!Number.isFinite(rate) || rate <= 0) throw new Error('Exchange rate response did not include a valid GBP rate')
    cacheExchangeRate(rate)
    if (!manuallySet.value) {
      eurToGbp.value = rate
      rateInput.value = rate
      rateStatus.value = 'Live rate'
    }
  } catch (error) {
    console.error('Could not fetch exchange rate:', error)
    if (!manuallySet.value) {
      rateStatus.value = 'Saved rate'
      rateError.value = 'Could not get a live rate. Your saved rate is still being used; you can adjust it above.'
    }
  } finally {
    isLoading.value = false
  }
}

function saveRate() {
  const rate = rateInput.value
  if (rate === null || !Number.isFinite(rate) || rate <= 0) {
    rateError.value = 'Enter an exchange rate greater than zero.'
    return
  }

  saveManualExchangeRate(rate)
  eurToGbp.value = rate
  rateInput.value = rate
  manuallySet.value = true
  rateStatus.value = 'Manual rate'
  rateError.value = ''
}

function useAutomaticRate() {
  clearManualExchangeRate()
  manuallySet.value = false
  void refreshExchangeRate()
}

const allPeople = computed(() => {
  const people = new Set<string>()
  props.costs.forEach((cost) => {
    people.add(cost.payer)
    cost.shares.forEach((share) => people.add(share.who))
  })
  return Array.from(people).filter(Boolean)
})

const actualPaid = computed(() => {
  const result: Record<string, number> = {}
  props.costs.forEach((cost) => {
    const rate = cost.currency === 'EUR' ? eurToGbp.value : 1
    result[cost.payer] = (result[cost.payer] || 0) + (cost.amount ?? 0) * rate
  })
  return result
})

const fairShare = computed(() => {
  const result: Record<string, number> = {}
  props.costs.forEach((cost) => {
    const rate = cost.currency === 'EUR' ? eurToGbp.value : 1
    cost.shares.forEach((share) => {
      result[share.who] = (result[share.who] || 0) + (share.amount ?? 0) * rate
    })
  })
  return result
})

const balances = computed(() => {
  const result: Record<string, number> = {}
  allPeople.value.forEach((person) => {
    const paid = actualPaid.value[person] || 0
    const share = fairShare.value[person] || 0
    result[person] = Number((paid - share).toFixed(2))
  })
  return result
})

function balanceClass(balance: number) {
  if (balance > 0.005) return 'receive'
  if (balance < -0.005) return 'pay'
  return 'settled'
}
</script>

<style scoped>
.rate-card {
  display: grid;
  gap: .9rem;
  padding: 1.1rem 1.2rem;
  border: 1px solid var(--line);
  border-radius: 1.2rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.rate-card-heading,
.rate-form {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .75rem;
}

.rate-card-heading h2 {
  margin: 0;
  color: var(--ink);
  font-size: .95rem;
  font-weight: 750;
}

.rate-card-heading p {
  margin: .2rem 0 0;
  color: var(--muted);
  font-size: .75rem;
}

.rate-status {
  flex: 0 0 auto;
  padding: .3rem .6rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: .68rem;
  font-weight: 750;
}

.rate-status.is-manual {
  background: var(--positive-bg);
  color: var(--positive-ink);
}

.rate-form {
  justify-content: flex-start;
  flex-wrap: wrap;
}

.rate-field {
  display: flex;
  height: 2.5rem;
  align-items: center;
  gap: .45rem;
  padding: 0 .65rem;
  border: 1px solid var(--line);
  border-radius: .75rem;
  background: var(--input);
  color: var(--muted);
  font-size: .75rem;
  font-weight: 700;
}

.rate-field input {
  width: 6rem;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ink);
  font-size: .9rem;
  font-weight: 750;
}

.rate-save,
.rate-reset {
  min-height: 2.5rem;
  padding: 0 .8rem;
  border: 0;
  border-radius: .75rem;
  cursor: pointer;
  font: inherit;
  font-size: .75rem;
  font-weight: 750;
}

.rate-save {
  background: var(--accent);
  color: #fff;
}

.rate-reset {
  background: var(--accent-soft);
  color: var(--accent);
}

.rate-reset:disabled {
  cursor: wait;
  opacity: .6;
}

.rate-error {
  margin: 0;
  color: var(--negative-ink);
  font-size: .75rem;
}

.summary-content {
  display: grid;
  gap: 1rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 255px), 1fr));
  gap: .85rem;
}

.summary-card {
  padding: 1.15rem;
  border: 1px solid var(--line);
  border-radius: 1.25rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.summary-card-heading {
  display: flex;
  align-items: center;
  gap: .65rem;
}

.person-avatar {
  display: grid;
  width: 2.4rem;
  height: 2.4rem;
  place-items: center;
  border-radius: .85rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 800;
}

.summary-name {
  color: var(--ink);
  font-weight: 750;
}

.summary-amounts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: .75rem;
  margin: 1rem 0;
}

.summary-amounts div {
  display: grid;
  gap: .2rem;
}

.summary-amounts span {
  color: var(--muted);
  font-size: .72rem;
}

.summary-amounts strong {
  color: var(--ink);
  font-size: 1rem;
}

.balance-indicator {
  padding: .65rem .75rem;
  border-radius: .8rem;
  font-size: .75rem;
}

.balance-indicator strong {
  font-size: .8rem;
}

.balance-indicator.receive {
  background: var(--positive-bg);
  color: var(--positive-ink);
}

.balance-indicator.pay {
  background: var(--negative-bg);
  color: var(--negative-ink);
}

.balance-indicator.settled {
  background: var(--accent-soft);
  color: var(--accent);
}

.summary-empty {
  padding: 2rem;
  border: 1px dashed var(--line);
  border-radius: 1.2rem;
  color: var(--muted);
  text-align: center;
}

@media (max-width: 520px) {
  .rate-card-heading {
    align-items: flex-start;
  }

  .rate-form {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .rate-field {
    grid-column: 1 / -1;
    justify-content: center;
  }
}
</style>
