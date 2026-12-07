<template>
  <Teleport to="body">
    <div v-if="visible" class="dialog-backdrop" @click.self="cancel">
      <section class="dialog-card" role="dialog" aria-modal="true" :aria-label="confirmLabel">
        <p class="dialog-message">{{ message }}</p>
        <div class="dialog-actions">
          <button v-if="showCancel" class="dialog-cancel" type="button" @click="cancel">Cancel</button>
          <button class="dialog-confirm" :class="confirmStyle" type="button" @click="ok">{{ confirmLabel }}</button>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const visible = ref(false)
const message = ref('')
const showCancel = ref(true)
const confirmLabel = ref('OK')
const confirmStyle = ref('danger')

let resolveFn: ((value: boolean) => void) | null = null

function confirm(msg: string, label = 'Delete'): Promise<boolean> {
  message.value = msg
  showCancel.value = true
  confirmLabel.value = label
  confirmStyle.value = 'danger'
  visible.value = true
  return new Promise((resolve) => {
    resolveFn = resolve
  })
}

function alert(msg: string): Promise<boolean> {
  message.value = msg
  showCancel.value = false
  confirmLabel.value = 'OK'
  confirmStyle.value = 'primary'
  visible.value = true
  return new Promise((resolve) => {
    resolveFn = resolve
  })
}

function ok() {
  visible.value = false
  resolveFn?.(true)
  resolveFn = null
}

function cancel() {
  visible.value = false
  resolveFn?.(false)
  resolveFn = null
}

defineExpose({ confirm, alert })
</script>

<style scoped>
.dialog-backdrop {
  position: fixed;
  z-index: 60;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgb(44 30 42 / 42%);
  backdrop-filter: blur(5px);
}

.dialog-card {
  width: min(100%, 24rem);
  padding: 1.4rem;
  border: 1px solid var(--line);
  border-radius: 1.35rem;
  background: var(--surface);
  box-shadow: 0 24px 80px rgb(44 30 42 / 22%);
}

.dialog-message {
  margin: 0;
  color: var(--ink);
  font-size: .95rem;
  white-space: pre-line;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: .6rem;
  margin-top: 1.25rem;
}

.dialog-actions button {
  min-height: 2.5rem;
  padding: 0 .9rem;
  border: 0;
  border-radius: .8rem;
  cursor: pointer;
  font-size: .8rem;
  font-weight: 750;
}

.dialog-cancel {
  background: var(--accent-soft);
  color: var(--ink);
}

.dialog-confirm {
  background: #c64f64;
  color: #fff;
}

.dialog-confirm.primary {
  background: var(--accent);
}
</style>
