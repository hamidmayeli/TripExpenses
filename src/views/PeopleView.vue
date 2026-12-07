<script setup lang="ts">
import { ref } from 'vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { addPerson, getPeople, removePerson } from '@/store'

const people = ref<string[]>(getPeople())
const newName = ref('')
const errorMessage = ref('')
const dialog = ref<InstanceType<typeof ConfirmDialog>>()

function createPerson() {
  try {
    people.value = addPerson(newName.value)
    newName.value = ''
    errorMessage.value = ''
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error)
  }
}

async function deletePerson(name: string) {
  const confirmed = await dialog.value?.confirm(
    `Remove ${name} from the participant list? Existing expenses will be kept.`,
    'Remove person',
  )
  if (confirmed) people.value = removePerson(name)
}
</script>

<template>
  <main class="page-container people-page">
    <section class="page-intro">
      <div>
        <p class="eyebrow">THE PEOPLE YOU’RE SHARING WITH</p>
        <h1>Your people</h1>
        <p class="page-description">Add everyone on the trip. Their names will be ready in every expense.</p>
      </div>
      <span class="people-illustration" aria-hidden="true">☺</span>
    </section>

    <section class="people-card">
      <h2>Add someone to the trip</h2>
      <form class="add-person-form" @submit.prevent="createPerson">
        <label class="visually-hidden" for="person-name">Person’s name</label>
        <input id="person-name" v-model="newName" type="text" maxlength="60" placeholder="e.g. Alex" autocomplete="off" />
        <button class="primary-button" type="submit" :disabled="!newName.trim()">＋ Add person</button>
      </form>
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
    </section>

    <section class="people-list-section">
      <div class="section-title-row">
        <div>
          <h2>On this trip <span>{{ people.length }}</span></h2>
          <p>These names appear in payer and share menus.</p>
        </div>
      </div>
      <div v-if="people.length" class="people-list">
        <article v-for="(person, index) in people" :key="person" class="person-card">
          <span class="person-avatar" :class="`avatar-${index % 4}`">{{ person.charAt(0).toUpperCase() }}</span>
          <span class="person-name">{{ person }}</span>
          <button type="button" class="remove-person" :aria-label="`Remove ${person}`" @click="deletePerson(person)">×</button>
        </article>
      </div>
      <div v-else class="people-empty">
        <span aria-hidden="true">✦</span>
        <strong>Your crew starts here</strong>
        <p>Add the people joining the trip to get started.</p>
      </div>
    </section>
    <ConfirmDialog ref="dialog" />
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
  max-width: 34rem;
  margin: .55rem 0 0;
  color: var(--muted);
}

.people-illustration {
  display: grid;
  width: 3.5rem;
  height: 3.5rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 1.2rem;
  background: var(--person-one-bg);
  color: var(--person-one-ink);
  font-size: 1.65rem;
}

.people-card {
  padding: clamp(1.15rem, 3vw, 1.75rem);
  border: 1px solid var(--line);
  border-radius: 1.5rem;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.people-card h2,
.section-title-row h2 {
  margin: 0;
  color: var(--ink);
  font-size: 1.1rem;
  font-weight: 750;
}

.add-person-form {
  display: flex;
  gap: .65rem;
  margin-top: 1rem;
}

.add-person-form input {
  width: 100%;
  min-width: 0;
  height: 2.9rem;
  padding: 0 .9rem;
  border: 1px solid var(--line);
  border-radius: .9rem;
  background: var(--input);
  color: var(--ink);
  font: inherit;
  outline: none;
}

.add-person-form input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
}

.primary-button {
  flex: 0 0 auto;
  min-height: 2.9rem;
  padding: 0 1rem;
  border: 0;
  border-radius: .9rem;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-size: .82rem;
  font-weight: 750;
}

.primary-button:disabled {
  cursor: not-allowed;
  opacity: .48;
}

.form-error {
  margin: .6rem 0 0;
  color: var(--danger-ink);
  font-size: .8rem;
}

.people-list-section {
  margin-top: 2rem;
}

.section-title-row h2 span {
  display: inline-grid;
  min-width: 1.5rem;
  height: 1.5rem;
  margin-left: .35rem;
  place-items: center;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: .75rem;
}

.section-title-row p {
  margin: .25rem 0 0;
  color: var(--muted);
  font-size: .82rem;
}

.people-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
  gap: .75rem;
  margin-top: .9rem;
}

.person-card {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: .75rem;
  padding: .8rem;
  border: 1px solid var(--line);
  border-radius: 1rem;
  background: var(--surface);
}

.person-avatar {
  display: grid;
  width: 2.6rem;
  height: 2.6rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: .9rem;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 800;
}

.avatar-1 {
  background: var(--person-two-bg);
  color: var(--person-two-ink);
}

.avatar-2 {
  background: var(--person-three-bg);
  color: var(--person-three-ink);
}

.avatar-3 {
  background: var(--person-four-bg);
  color: var(--person-four-ink);
}

.person-name {
  flex: 1;
  overflow: hidden;
  color: var(--ink);
  font-weight: 700;
  text-overflow: ellipsis;
}

.remove-person {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border: 0;
  border-radius: .7rem;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-size: 1.25rem;
}

.remove-person:hover {
  background: var(--danger-bg);
  color: var(--danger-ink);
}

.people-empty {
  display: grid;
  justify-items: center;
  gap: .35rem;
  margin-top: .9rem;
  padding: 2rem 1rem;
  border: 1px dashed var(--line);
  border-radius: 1.2rem;
  color: var(--muted);
  text-align: center;
}

.people-empty > span {
  color: var(--accent);
  font-size: 1.5rem;
}

.people-empty strong {
  color: var(--ink);
}

.people-empty p {
  margin: 0;
  font-size: .84rem;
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
</style>
