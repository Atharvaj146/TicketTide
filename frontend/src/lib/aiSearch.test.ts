import { describe, expect, it } from 'vitest'
import { describeFilters } from './aiSearch'

describe('describeFilters', () => {
  it('describes what the AI understood, in reading order', () => {
    expect(describeFilters({ category: 'comedy', from: '2030-01-05', to: '2030-01-06', maxPrice: '1000' })).toEqual([
      'Comedy',
      '5 Jan – 6 Jan',
      'Up to ₹1,000',
    ])
  })

  it('names keywords and venue', () => {
    expect(describeFilters({ name: 'coldplay', venue: 'Mumbai' })).toEqual(['“coldplay”', 'in Mumbai'])
  })

  it('handles open-ended and single-day ranges', () => {
    expect(describeFilters({ from: '2030-01-05' })).toEqual(['From 5 Jan'])
    expect(describeFilters({ to: '2030-01-06' })).toEqual(['Until 6 Jan'])
    expect(describeFilters({ from: '2030-01-05', to: '2030-01-05' })).toEqual(['5 Jan'])
  })

  it('describes price ranges, including free', () => {
    expect(describeFilters({ minPrice: '500', maxPrice: '1500' })).toEqual(['₹500 – ₹1,500'])
    expect(describeFilters({ minPrice: '500' })).toEqual(['From ₹500'])
    expect(describeFilters({ maxPrice: '0' })).toEqual(['Free'])
  })

  it('returns nothing for no filters', () => {
    expect(describeFilters({})).toEqual([])
  })
})
