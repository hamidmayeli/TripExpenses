<template>
  <section class="summary-content">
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

interface ExchangeRateResponse {
  rates: Record<string, number>
}

const props = defineProps<{
  costs: CostData[]
}>()

const eurToGbp = ref(0.85)

onMounted(async () => {
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/EUR')
    if (!response.ok) throw new Error(`Exchange rate request failed (${response.status})`)
    const json = (await response.json()) as ExchangeRateResponse
    const rate = json.rates.GBP
    if (!Number.isFinite(rate) || rate <= 0) throw new Error('Exchange rate response did not include a valid GBP rate')
    eurToGbp.value = rate
  } catch (error) {
    console.error('Could not fetch exchange rate:', error)
  }
})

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
  background: #e8f5ed;
  color: #387753;
}

.balance-indicator.pay {
  background: #fff0e8;
  color: #a45b40;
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
</style>
