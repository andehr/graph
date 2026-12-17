import { describe, expect, it } from 'vitest'
import { defaultConfigValues } from '@cosmos.gl/graph'
import { GraphData } from '@/graph/modules/GraphData'
import type { GraphConfigInterface } from '@/graph/config'

type Grouped = { _linksBySource: unknown; _linksByTarget: unknown }

describe('links grouped by point', () => {
  it('builds the grouped links on first read only, and regroups when the links change', () => {
    const data = new GraphData({ ...defaultConfigValues } as unknown as GraphConfigInterface)
    const grouped = data as unknown as Grouped
    data.inputPointPositions = new Float32Array(2 * 4)
    // 0→1, 0→2, 2→1, and a link to a point that does not exist (left out).
    data.inputLinks = new Uint32Array([0, 1, 0, 2, 2, 1, 3, 9])
    data.update()

    // Degrees come from the per-point counts; the per-link lists are not built yet.
    expect(data.outDegree).toEqual([2, 0, 1, 0])
    expect(data.inDegree).toEqual([0, 2, 1, 0])
    expect(data.degree).toEqual([2, 2, 2, 0])
    expect(grouped._linksBySource).toBeUndefined()
    expect(grouped._linksByTarget).toBeUndefined()

    expect(data.getNeighboringPointIndices(1).sort()).toEqual([0, 2])
    expect(data.getConnectedLinkIndices([0, 2]).sort()).toEqual([1])
    expect(Array.from(data.linksBySource?.neighbors ?? [])).toEqual([1, 2, 1])
    expect(Array.from(data.linksByTarget?.linkIndices ?? [])).toEqual([0, 2, 1])
    expect(data.sourceIndexToTargetIndices?.[0]).toEqual([[1, 0], [2, 1]])

    // New links drop the built lists; the next read sees only the new links.
    data.inputLinks = new Uint32Array([3, 0])
    data.update()
    expect(grouped._linksBySource).toBeUndefined()
    expect(data.degree).toEqual([1, 0, 0, 1])
    expect(data.getNeighboringPointIndices(0)).toEqual([3])
    expect(data.sourceIndexToTargetIndices?.[3]).toEqual([[0, 0]])
  })

  it('has no grouped links without links', () => {
    const data = new GraphData({ ...defaultConfigValues } as unknown as GraphConfigInterface)
    data.inputPointPositions = new Float32Array(2 * 2)
    data.update()
    expect(data.linksBySource).toBeUndefined()
    expect(data.getNeighboringPointIndices(0)).toEqual([])
    expect(data.degree).toEqual([0, 0])
  })
})
