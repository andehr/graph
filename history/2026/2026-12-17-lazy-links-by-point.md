# Links grouped by point only when read

**Why:** every `update()` that changed the links built `linksBySource` and
`linksByTarget`: two `Uint32` per link in each direction, 16 bytes a link. Only
the link force and the neighbour lookups (`getNeighboringPointIndices`,
`getConnectedLinkIndices`) read them, so an app that draws links with
`enableSimulation: false` held them for nothing — 160 MB at 10M links, in a
browser page whose memory is capped.

**Notes:** the per-point counts (`Uint32` per point) are still built on every
links change, since they give `degree`, `inDegree` and `outDegree`. The grouped
links are built from them on first read of `linksBySource` / `linksByTarget`,
which are now getters, and dropped when the links or the point count change.
Reads return the same arrays as before, so callers see no difference.
