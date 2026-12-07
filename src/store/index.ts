const PEOPLE_KEY = 'people'
const EXCHANGE_RATE_KEY = 'eurToGbpRate'
const EXCHANGE_RATE_MANUAL_KEY = 'eurToGbpRateManual'
const DEFAULT_EUR_TO_GBP_RATE = 0.85

const saveRecord = (record: CostData) => {
  validateRecord(record)

  const records = JSON.parse(localStorage.getItem('records') || '[]') as CostData[]
  records.push(record)
  localStorage.setItem('records', JSON.stringify(records))
}

const validateRecord = (record: CostData) => {
  // All fields are required
  if (!record.payer || !record.amount || !record.currency || !record.what || !record.shares) {
    throw new Error('All fields are required')
  }

  // Validate shares
  record.shares.forEach((share) => {
    if (!share.who || share.amount === null) {
      throw new Error('All fields are required')
    }
  })

  // Validate amount (record.amount should be equal to the sum of shares)
  const totalSharesCents = record.shares.reduce((acc, share) => acc + Math.round((share.amount || 0) * 100), 0)
  const amountCents = Math.round(record.amount * 100)
  if (amountCents !== totalSharesCents) {
    throw new Error('The total amount should be equal to the sum of shares')
  }
}

const getRecords = () => {
  return JSON.parse(localStorage.getItem('records') || '[]') as CostData[]
}

const getPeople = () => {
  const savedPeople = localStorage.getItem(PEOPLE_KEY)
  if (savedPeople !== null) {
    return JSON.parse(savedPeople) as string[]
  }

  const legacyPeople = new Set<string>()
  getRecords().forEach((record) => {
    if (record.payer) legacyPeople.add(record.payer)
    record.shares.forEach((share) => {
      if (share.who) legacyPeople.add(share.who)
    })
  })

  const people = Array.from(legacyPeople)
  localStorage.setItem(PEOPLE_KEY, JSON.stringify(people))
  return people
}

const addPerson = (name: string) => {
  const trimmedName = name.trim()
  if (!trimmedName) throw new Error('Enter a name')

  const people = getPeople()
  if (people.some((person) => person.toLocaleLowerCase() === trimmedName.toLocaleLowerCase())) {
    throw new Error('That person is already on the list')
  }

  people.push(trimmedName)
  localStorage.setItem(PEOPLE_KEY, JSON.stringify(people))
  return people
}

const removePerson = (name: string) => {
  const people = getPeople().filter((person) => person !== name)
  localStorage.setItem(PEOPLE_KEY, JSON.stringify(people))
  return people
}

const getExchangeRateSetting = () => {
  const savedRate = Number(localStorage.getItem(EXCHANGE_RATE_KEY))
  return {
    rate: Number.isFinite(savedRate) && savedRate > 0 ? savedRate : DEFAULT_EUR_TO_GBP_RATE,
    manuallySet: localStorage.getItem(EXCHANGE_RATE_MANUAL_KEY) === 'true',
  }
}

const saveManualExchangeRate = (rate: number) => {
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Exchange rate must be a number greater than zero')
  }

  localStorage.setItem(EXCHANGE_RATE_KEY, String(rate))
  localStorage.setItem(EXCHANGE_RATE_MANUAL_KEY, 'true')
}

const cacheExchangeRate = (rate: number) => {
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Exchange rate must be a number greater than zero')
  }

  if (localStorage.getItem(EXCHANGE_RATE_MANUAL_KEY) !== 'true') {
    localStorage.setItem(EXCHANGE_RATE_KEY, String(rate))
  }
}

const clearManualExchangeRate = () => {
  localStorage.removeItem(EXCHANGE_RATE_MANUAL_KEY)
}

const removeRecord = (index: number) => {
  const records = JSON.parse(localStorage.getItem('records') || '[]') as CostData[]
  records.splice(index, 1)
  localStorage.setItem('records', JSON.stringify(records))
}

const updateRecord = (index: number, record: CostData) => {
  validateRecord(record)
  const records = JSON.parse(localStorage.getItem('records') || '[]') as CostData[]
  records[index] = record
  localStorage.setItem('records', JSON.stringify(records))
}

const addLog = (type: 'info' | 'error' | 'warning', message: string, data: object) => {
  const logs = JSON.parse(sessionStorage.getItem('logs') || '[]') as Log[]
  const log: Log = {
    date: new Date(),
    type,
    message,
    data,
  }
  logs.push(log)
  sessionStorage.setItem('logs', JSON.stringify(logs))
}

const getLogs = () => {
  const logs = JSON.parse(sessionStorage.getItem('logs') || '[]') as Log[]

  return logs.reverse().map((log) => {
    return {
      ...log,
      date: new Date(log.date),
    }
  })
}

export {
  saveRecord,
  validateRecord,
  getRecords,
  getPeople,
  addPerson,
  removePerson,
  getExchangeRateSetting,
  saveManualExchangeRate,
  cacheExchangeRate,
  clearManualExchangeRate,
  removeRecord,
  updateRecord,
  addLog,
  getLogs,
}
