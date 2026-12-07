import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import CostInput from './CostInput.vue'
import { addPerson, getPeople } from '@/store'

describe('CostInput', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('splits the remainder across selected people and saves exact cents', async () => {
    const wrapper = mount(CostInput, {
      props: { people: ['W1', 'W2', 'W3'] },
    })
    const selects = wrapper.findAll('select')
    await selects[0].setValue('W1')
    await selects[2].setValue('W1')

    const amounts = wrapper.findAll('input[type="number"]')
    await amounts[0].setValue('20.01')
    await amounts[1].setValue('10')
    await wrapper.find('input[type="text"]').setValue('Dinner')

    const chips = wrapper.findAll('.person-chip')
    await chips[1].trigger('click')
    await chips[2].trigger('click')
    await wrapper.find('.split-button').trigger('click')

    expect(wrapper.findAll('.share-row')).toHaveLength(3)
    expect(
      wrapper.findAll('.share-amount input').map((input) => {
        const element = input.element
        return element instanceof HTMLInputElement ? element.value : ''
      }),
    ).toEqual(['10', '5.01', '5'])

    await wrapper.find('form').trigger('submit')

    const saved = wrapper.emitted('save')?.[0]?.[0] as CostData
    expect(saved.shares.map((share) => share.amount)).toEqual([10, 5.01, 5])
    expect(JSON.parse(localStorage.getItem('records') ?? '[]')).toHaveLength(1)
  })
})

describe('participant registry', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('imports existing names and prevents duplicate participants', () => {
    localStorage.setItem(
      'records',
      JSON.stringify([{ payer: 'W1', shares: [{ who: 'W2', amount: 4 }] }]),
    )

    expect(getPeople()).toEqual(['W1', 'W2'])
    expect(addPerson(' W3 ')).toEqual(['W1', 'W2', 'W3'])
    expect(() => addPerson('w3')).toThrow('already on the list')
  })
})
