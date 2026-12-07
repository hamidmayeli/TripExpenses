import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CostSummary from './CostSummary.vue'

describe('CostSummary exchange rate', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('lets the user set a persistent rate when fetching fails', async () => {
    const wrapper = mount(CostSummary, {
      props: {
        costs: [
          {
            payer: 'Sara',
            amount: 10,
            currency: 'EUR',
            what: 'Dinner',
            shares: [{ who: 'Leo', amount: 10 }],
          },
        ],
      },
    })
    await flushPromises()

    expect(wrapper.text()).toContain('Could not get a live rate')
    await wrapper.get('input[aria-label="Pounds per euro"]').setValue(0.9)
    await wrapper.get('form').trigger('submit')

    expect(wrapper.text()).toContain('£9.00')
    expect(localStorage.getItem('eurToGbpRate')).toBe('0.9')
    expect(localStorage.getItem('eurToGbpRateManual')).toBe('true')

    wrapper.unmount()
    const restored = mount(CostSummary, {
      props: { costs: [] },
    })
    expect(restored.find('input[aria-label="Pounds per euro"]').element).toHaveProperty('value', '0.9')
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
