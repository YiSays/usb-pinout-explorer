import { pinCategoryMeta } from '../data/categories'

export function Legend() {
  return (
    <div className="legend" aria-label="引脚类别图例">
      {(Object.keys(pinCategoryMeta) as Array<keyof typeof pinCategoryMeta>).map((category) => (
        <span className="legend-item" key={category}>
          <i style={{ backgroundColor: pinCategoryMeta[category].color }} />
          {pinCategoryMeta[category].label}
        </span>
      ))}
    </div>
  )
}
